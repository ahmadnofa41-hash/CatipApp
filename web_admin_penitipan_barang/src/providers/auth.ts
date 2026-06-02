import type { AuthProvider } from "@refinedev/core";
import { API_URL, TOKEN_KEY } from "./constants";

const USER_KEY = "refine-user";

export const authProvider: AuthProvider = {
  // ── LOGIN ─────────────────────────────────────────────────
  login: async ({ no_telpon, password }) => {
    try {
      const res = await fetch(`${API_URL}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ no_telpon, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        return {
          success: false,
          error: {
            name: "LoginError",
            message: data.message ?? "Nomor telepon atau password salah",
          },
        };
      }

      if (data.role !== "admin") {
        return {
          success: false,
          error: {
            name: "ForbiddenError",
            message: "Akses ditolak. Hanya admin yang dapat masuk.",
          },
        };
      }

      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(
        USER_KEY,
        JSON.stringify({
          id: data.userId,
          name: `Admin (${data.userId})`,
          role: data.role,
          no_telpon,
        })
      );

      return { success: true, redirectTo: "/" };
    } catch {
      return {
        success: false,
        error: {
          name: "NetworkError",
          message: "Tidak dapat terhubung ke server. Periksa koneksi Anda.",
        },
      };
    }
  },

  // ── LOGOUT ────────────────────────────────────────────────
  logout: async () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    return { success: true, redirectTo: "/login" };
  },

  // ── CHECK AUTH ────────────────────────────────────────────
  check: async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      return { authenticated: true };
    }
    return { authenticated: false, redirectTo: "/login" };
  },

  // ── PERMISSIONS ───────────────────────────────────────────
  getPermissions: async () => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw);
    return user.role ?? null;
  },

  // ── IDENTITY ──────────────────────────────────────────────
  getIdentity: async () => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw);
    return {
      id: user.id,
      name: user.name,
      avatar: `https://ui-avatars.com/api/?name=Admin&background=6366f1&color=fff`,
      role: user.role,
      no_telpon: user.no_telpon,
    };
  },

  // ── ERROR HANDLING ────────────────────────────────────────
  onError: async (error) => {
    if (error?.statusCode === 401 || error?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      return { logout: true, redirectTo: "/login" };
    }
    return { error };
  },
};
