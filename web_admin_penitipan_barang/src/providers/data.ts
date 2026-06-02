import type { DataProvider } from "@refinedev/core";
import { TOKEN_KEY, API_URL } from "./constants";

// Map resource name ke path endpoint yang sesuai
const resourcePathMap: Record<string, string> = {
  users: "users",
  penitip: "penitip",
  pelanggan: "pelanggan",
  barang: "barang",
  penitipan: "penitipan",
  transaksi: "transaksi",
  "request-barang": "request-barang",
  warung: "warung",
  penjualan: "penjualan",
};

// Primary key per resource (default: "id")
const resourceIdMap: Record<string, string> = {
  users: "id_user",
};

function getPath(resource: string): string {
  return resourcePathMap[resource] ?? resource;
}

function getId(resource: string, record: Record<string, unknown>): unknown {
  const idField = resourceIdMap[resource] ?? "id";
  return record[idField];
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem(TOKEN_KEY);
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function httpRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...(options.headers ?? {}),
    },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw {
      message: errorBody.message ?? `HTTP ${res.status}`,
      statusCode: res.status,
    };
  }

  return res.json();
}

/**
 * Normalise setiap record agar selalu punya field `id`
 * yang dibutuhkan Refine untuk routing dan operasi CRUD.
 */
function normaliseRecord(
  resource: string,
  record: Record<string, unknown>
): Record<string, unknown> {
  const idField = resourceIdMap[resource];
  if (idField && record[idField] !== undefined && record.id === undefined) {
    return { ...record, id: record[idField] };
  }
  return record;
}

export const dataProvider: DataProvider = {
  // ── GET LIST ──────────────────────────────────────────────
  getList: async ({ resource, pagination, sorters, filters }) => {
    const path = getPath(resource);
    const url = new URL(`${API_URL}/${path}`);

    // Pagination
    if (pagination) {
      const page = pagination.current ?? 1;
      const perPage = pagination.pageSize ?? 10;
      url.searchParams.set("_page", String(page));
      url.searchParams.set("_limit", String(perPage));
    }

    // Sorting
    if (sorters && sorters.length > 0) {
      url.searchParams.set("_sort", sorters[0].field);
      url.searchParams.set("_order", sorters[0].order);
    }

    // Filters
    if (filters) {
      filters.forEach((f) => {
        if ("field" in f) {
          url.searchParams.set(f.field, String(f.value));
        }
      });
    }

    const raw = await httpRequest<unknown>(url.toString());

    // API bisa return array murni atau { data, total }
    if (Array.isArray(raw)) {
      const data = raw.map((r) =>
        normaliseRecord(resource, r as Record<string, unknown>)
      );
      return { data, total: data.length };
    }

    const obj = raw as { data?: unknown[]; total?: number };
    const data = (obj.data ?? []).map((r) =>
      normaliseRecord(resource, r as Record<string, unknown>)
    );
    return { data, total: obj.total ?? data.length };
  },

  // ── GET ONE ───────────────────────────────────────────────
  getOne: async ({ resource, id }) => {
    const path = getPath(resource);
    const raw = await httpRequest<Record<string, unknown>>(
      `${API_URL}/${path}/${id}`
    );
    return { data: normaliseRecord(resource, raw) };
  },

  // ── CREATE ────────────────────────────────────────────────
  create: async ({ resource, variables }) => {
    const path = getPath(resource);
    const raw = await httpRequest<Record<string, unknown>>(
      `${API_URL}/${path}`,
      { method: "POST", body: JSON.stringify(variables) }
    );
    return { data: normaliseRecord(resource, raw) };
  },

  // ── UPDATE ────────────────────────────────────────────────
  update: async ({ resource, id, variables }) => {
    const path = getPath(resource);
    const raw = await httpRequest<Record<string, unknown>>(
      `${API_URL}/${path}/${id}`,
      { method: "PUT", body: JSON.stringify(variables) }
    );
    return { data: normaliseRecord(resource, raw) };
  },

  // ── DELETE ────────────────────────────────────────────────
  deleteOne: async ({ resource, id }) => {
    const path = getPath(resource);
    const raw = await httpRequest<Record<string, unknown>>(
      `${API_URL}/${path}/${id}`,
      { method: "DELETE" }
    );
    return { data: normaliseRecord(resource, raw) };
  },

  // ── GET MANY ──────────────────────────────────────────────
  getMany: async ({ resource, ids }) => {
    const path = getPath(resource);
    const results = await Promise.all(
      ids.map((id) =>
        httpRequest<Record<string, unknown>>(`${API_URL}/${path}/${id}`)
      )
    );
    return { data: results.map((r) => normaliseRecord(resource, r)) };
  },

  getApiUrl: () => API_URL,
};
