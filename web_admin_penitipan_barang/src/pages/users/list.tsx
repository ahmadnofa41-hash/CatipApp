import { List, ShowButton, DeleteButton, useTable, CreateButton, EditButton } from "@refinedev/antd";
import { Table, Space, Tag } from "antd";
import { PlusOutlined } from "@ant-design/icons";

export const UserList = () => {
  const { tableProps } = useTable({ syncWithLocation: true });

  const currentPage = (tableProps.pagination as { current?: number })?.current ?? 1;
  const pageSize = (tableProps.pagination as { pageSize?: number })?.pageSize ?? 10;

  return (
    <List
      title="Pengguna"
      headerButtons={<CreateButton icon={<PlusOutlined />}>Tambah</CreateButton>}
    >
      <Table {...tableProps} rowKey="id" bordered>
        <Table.Column
          title="No."
          width={60}
          render={(_, __, index) => (currentPage - 1) * pageSize + index + 1}
        />
        <Table.Column dataIndex="no_telpon" title="No. Telepon" />
        <Table.Column
          dataIndex="role"
          title="Role"
          render={(val: string) => {
            const color = val === "pemasok" ? "blue" : val === "pelanggan" ? "green" : "red";
            return <Tag color={color}>{val}</Tag>;
          }}
        />
        <Table.Column
          title="Aksi"
          render={(_, record: { id: number }) => (
            <Space>
              <ShowButton hideText size="small" recordItemId={record.id} type="primary" variant="solid" />
              <EditButton hideText size="small" recordItemId={record.id} variant="solid" style={{ backgroundColor: '#faad14', borderColor: '#faad14', color: '#fff' }} />
              <DeleteButton hideText size="small" recordItemId={record.id} type="primary" />
            </Space>
          )}
        />
      </Table>
    </List>
  );
};
