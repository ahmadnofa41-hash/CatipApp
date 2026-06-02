import { Authenticated, Refine } from "@refinedev/core";
import { DevtoolsPanel, DevtoolsProvider } from "@refinedev/devtools";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";

import {
  ErrorComponent,
  ThemedLayout,
  ThemedSider,
  useNotificationProvider,
} from "@refinedev/antd";
import "@refinedev/antd/dist/reset.css";

import routerProvider, {
  CatchAllNavigate,
  DocumentTitleHandler,
  NavigateToResource,
  UnsavedChangesNotifier,
} from "@refinedev/react-router";
import { App as AntdApp } from "antd";
import { BrowserRouter, Outlet, Route, Routes } from "react-router";
import { Header } from "./components/header";
import { ConfirmModalProvider } from "./components/confirm-modal";
import { ColorModeContextProvider } from "./contexts/color-mode";

// Ionicons
import {
  PeopleOutline,
  StorefrontOutline,
  BriefcaseOutline,
  CubeOutline,
  ArchiveOutline,
  WalletOutline,
  CartOutline,
  HomeOutline,
  PersonOutline,
  LayersOutline,
  ReceiptOutline,
} from "react-ionicons";

// Pages — Resources nyata
import { UserList, UserShow, UserCreate, UserEdit } from "./pages/users";
import { PenitipList, PenitipShow } from "./pages/penitip";
import { PelangganList, PelangganShow } from "./pages/pelanggan";
import { BarangList, BarangShow } from "./pages/barang";
import { PenitipanList, PenitipanShow } from "./pages/penitipan";
import { TransaksiList, TransaksiShow } from "./pages/transaksi";
import { RequestBarangList, RequestBarangShow } from "./pages/request-barang";
import { WarungList, WarungShow } from "./pages/warung";

// Auth pages
import { Login } from "./pages/login";

// Providers
import { authProvider } from "./providers/auth";
import { dataProvider } from "./providers/data";

const SiderTitle = ({ collapsed }: { collapsed: boolean }) => (
  <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px" }}>
    <img
      src="/logo-app.jpeg"
      alt="Catip"
      style={{ width: 32, height: 32, borderRadius: 8, objectFit: "cover", flexShrink: 0 }}
    />
    {!collapsed && (
      <span style={{ fontWeight: 700, fontSize: "16px", color: "#2563eb" }}>
        Catip Admin
      </span>
    )}
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <RefineKbarProvider>
        <ColorModeContextProvider>
          <AntdApp>
            <ConfirmModalProvider>
            <DevtoolsProvider>
              <Refine
                dataProvider={dataProvider}
                notificationProvider={useNotificationProvider}
                routerProvider={routerProvider}
                authProvider={authProvider}
                resources={[
                  // ── Grup: Manajemen Pengguna ──────────────────────────────
                  {
                    name: "manajemen-pengguna",
                    meta: {
                      label: "Manajemen Pengguna",
                      icon: <PersonOutline color={"currentColor"} width={"18px"} height={"18px"} />,
                    },
                  },
                  {
                    name: "users",
                    list: "/users",
                    create: "/users/create",
                    edit: "/users/edit/:id",
                    show: "/users/show/:id",
                    meta: {
                      label: "Pengguna",
                      canDelete: true,
                      parent: "manajemen-pengguna",
                      icon: <PeopleOutline color={"currentColor"} width={"18px"} height={"18px"} />,
                    },
                  },
                  {
                    name: "penitip",
                    list: "/penitip",
                    show: "/penitip/show/:id",
                    meta: {
                      label: "Penitip",
                      canDelete: true,
                      parent: "manajemen-pengguna",
                      icon: <BriefcaseOutline color={"currentColor"} width={"18px"} height={"18px"} />,
                    },
                  },
                  {
                    name: "pelanggan",
                    list: "/pelanggan",
                    show: "/pelanggan/show/:id",
                    meta: {
                      label: "Pelanggan",
                      canDelete: true,
                      parent: "manajemen-pengguna",
                      icon: <StorefrontOutline color={"currentColor"} width={"18px"} height={"18px"} />,
                    },
                  },

                  // ── Grup: Manajemen Barang ────────────────────────────────
                  {
                    name: "manajemen-barang",
                    meta: {
                      label: "Manajemen Barang",
                      icon: <LayersOutline color={"currentColor"} width={"18px"} height={"18px"} />,
                    },
                  },
                  {
                    name: "barang",
                    list: "/barang",
                    show: "/barang/show/:id",
                    meta: {
                      label: "Barang",
                      canDelete: true,
                      parent: "manajemen-barang",
                      icon: <CubeOutline color={"currentColor"} width={"18px"} height={"18px"} />,
                    },
                  },
                  {
                    name: "penitipan",
                    list: "/penitipan",
                    show: "/penitipan/show/:id",
                    meta: {
                      label: "Penitipan",
                      canDelete: true,
                      parent: "manajemen-barang",
                      icon: <ArchiveOutline color={"currentColor"} width={"18px"} height={"18px"} />,
                    },
                  },
                  {
                    name: "request-barang",
                    list: "/request-barang",
                    show: "/request-barang/show/:id",
                    meta: {
                      label: "Request Barang",
                      canDelete: true,
                      parent: "manajemen-barang",
                      icon: <CartOutline color={"currentColor"} width={"18px"} height={"18px"} />,
                    },
                  },

                  // ── Grup: Operasional ─────────────────────────────────────
                  {
                    name: "operasional",
                    meta: {
                      label: "Operasional",
                      icon: <ReceiptOutline color={"currentColor"} width={"18px"} height={"18px"} />,
                    },
                  },
                  {
                    name: "transaksi",
                    list: "/transaksi",
                    show: "/transaksi/show/:id",
                    meta: {
                      label: "Transaksi",
                      canDelete: true,
                      parent: "operasional",
                      icon: <WalletOutline color={"currentColor"} width={"18px"} height={"18px"} />,
                    },
                  },
                  {
                    name: "warung",
                    list: "/warung",
                    show: "/warung/show/:id",
                    meta: {
                      label: "Warung",
                      parent: "operasional",
                      icon: <HomeOutline color={"currentColor"} width={"18px"} height={"18px"} />,
                    },
                  },
                ]}
                options={{
                  syncWithLocation: true,
                  warnWhenUnsavedChanges: true,
                }}
              >
                <Routes>
                  {/* Protected routes */}
                  <Route
                    element={
                      <Authenticated
                        key="authenticated-inner"
                        fallback={<CatchAllNavigate to="/login" />}
                      >
                        <ThemedLayout
                          Header={Header}
                          Sider={(props) => (
                            <ThemedSider 
                              {...props} 
                              fixed 
                              Title={({ collapsed }) => <SiderTitle collapsed={collapsed} />} 
                            />
                          )}
                        >
                          <Outlet />
                        </ThemedLayout>
                      </Authenticated>
                    }
                  >
                    <Route index element={<NavigateToResource resource="users" />} />

                    {/* Users */}
                    <Route path="/users">
                      <Route index element={<UserList />} />
                      <Route path="create" element={<UserCreate />} />
                      <Route path="edit/:id" element={<UserEdit />} />
                      <Route path="show/:id" element={<UserShow />} />
                    </Route>

                    {/* Penitip */}
                    <Route path="/penitip">
                      <Route index element={<PenitipList />} />
                      <Route path="show/:id" element={<PenitipShow />} />
                    </Route>

                    {/* Pelanggan */}
                    <Route path="/pelanggan">
                      <Route index element={<PelangganList />} />
                      <Route path="show/:id" element={<PelangganShow />} />
                    </Route>

                    {/* Barang */}
                    <Route path="/barang">
                      <Route index element={<BarangList />} />
                      <Route path="show/:id" element={<BarangShow />} />
                    </Route>

                    {/* Penitipan */}
                    <Route path="/penitipan">
                      <Route index element={<PenitipanList />} />
                      <Route path="show/:id" element={<PenitipanShow />} />
                    </Route>

                    {/* Transaksi */}
                    <Route path="/transaksi">
                      <Route index element={<TransaksiList />} />
                      <Route path="show/:id" element={<TransaksiShow />} />
                    </Route>

                    {/* Request Barang */}
                    <Route path="/request-barang">
                      <Route index element={<RequestBarangList />} />
                      <Route path="show/:id" element={<RequestBarangShow />} />
                    </Route>

                    {/* Warung */}
                    <Route path="/warung">
                      <Route index element={<WarungList />} />
                      <Route path="show/:id" element={<WarungShow />} />
                    </Route>

                    <Route path="*" element={<ErrorComponent />} />
                  </Route>

                  {/* Public routes */}
                  <Route
                    element={
                      <Authenticated
                        key="authenticated-outer"
                        fallback={<Outlet />}
                      >
                        <NavigateToResource />
                      </Authenticated>
                    }
                  >
                    <Route path="/login" element={<Login />} />
                  </Route>
                </Routes>

                <RefineKbar />
                <UnsavedChangesNotifier />
                <DocumentTitleHandler />
              </Refine>
              <DevtoolsPanel />
            </DevtoolsProvider>
            </ConfirmModalProvider>
          </AntdApp>
        </ColorModeContextProvider>
      </RefineKbarProvider>
    </BrowserRouter>
  );
}

export default App;
