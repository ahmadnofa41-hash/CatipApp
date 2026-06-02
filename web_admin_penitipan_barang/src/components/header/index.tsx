import type { RefineThemedLayoutHeaderProps } from "@refinedev/antd";
import { useGetIdentity } from "@refinedev/core";
import {
  Layout as AntdLayout,
  Avatar,
  Space,
  Switch,
  theme,
  Typography,
} from "antd";
import React, { useContext } from "react";
import { MoonOutline, SunnyOutline } from "react-ionicons";
import { ColorModeContext } from "../../contexts/color-mode";

const { Text } = Typography;
const { useToken } = theme;

type IUser = {
  id: number;
  name: string;
  avatar: string;
};

export const Header: React.FC<RefineThemedLayoutHeaderProps> = ({
  sticky = true,
}) => {
  const { token } = useToken();
  const { data: user } = useGetIdentity<IUser>();
  const { mode, setMode } = useContext(ColorModeContext);

  const headerStyles: React.CSSProperties = {
    backgroundColor: token.colorBgContainer,
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    padding: "0px 24px",
    height: "64px",
    borderBottom: `1px solid ${mode === "light" ? "#f0f0f0" : "#30363d"}`,
    boxShadow: mode === "light" ? "0 1px 2px 0 rgba(0, 0, 0, 0.03)" : "none",
  };

  if (sticky) {
    headerStyles.position = "sticky";
    headerStyles.top = 0;
    headerStyles.zIndex = 1;
  }

  return (
    <AntdLayout.Header style={headerStyles}>
      <Space size="large">
        <Switch
          checkedChildren={<MoonOutline color={"#fff"} width={"14px"} height={"14px"} />}
          unCheckedChildren={<SunnyOutline color={"#fff"} width={"14px"} height={"14px"} />}
          onChange={() => setMode(mode === "light" ? "dark" : "light")}
          defaultChecked={mode === "dark"}
        />
        <Space size="middle" style={{ cursor: "pointer" }}>
          {user?.name && <Text strong>{user.name}</Text>}
          {user?.avatar && <Avatar src={user?.avatar} alt={user?.name} size="default" style={{ border: `2px solid ${token.colorPrimary}` }} />}
        </Space>
      </Space>
    </AntdLayout.Header>
  );
};
