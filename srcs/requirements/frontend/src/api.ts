import type { AuthResponse, Category, DateRange, RecurringRule, Summary, Tag, Transaction, User } from "./types";

const TOKEN_KEY = "budget_token";

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string | null): void =>
  t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY);

let onUnauthorized: () => void = () => {};
export const setUnauthorizedHandler = (fn: () => void): void => {
  onUnauthorized = fn;
};

export class ApiError extends Error {
  data: unknown;

  constructor(message: string, data?: unknown) {
    super(message);
    this.data = data;
  }
}

function flattenErrors(data: unknown): string {
  if (!data) return "Something went wrong.";
  if (typeof data === "string") return data;
  if (typeof data !== "object") return String(data);
  const obj = data as Record<string, unknown>;
  if (typeof obj.detail === "string") return obj.detail;
  return Object.entries(obj)
    .map(([k, v]) => `${k === "non_field_errors" ? "" : k + ": "}${([] as unknown[]).concat(v).join(" ")}`)
    .join("\n");
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Token ${token}`;
  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) {
    onUnauthorized();
    throw new ApiError("Your session has expired.");
  }
  if (res.status === 204) return null as T;
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(flattenErrors(data), data);
  return data as T;
}

type Params = Record<string, string | number | null | undefined>;

const qs = (params: Params = {}): string => {
  const entries = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => [k, String(v)]);
  const s = new URLSearchParams(entries).toString();
  return s ? `?${s}` : "";
};

/** Write payloads: ids for relations, amounts as strings. */
export interface CategoryInput {
  name: string;
  icon: string;
  color: string;
  monthly_limit: string | null;
  note?: string;
  kind?: Category["kind"];
}

export interface TransactionInput {
  category: number;
  tag: number | null;
  amount: string;
  date: string;
  description: string;
}

export interface RecurringInput {
  category: number;
  tag: number | null;
  amount: string;
  description: string;
  frequency: RecurringRule["frequency"];
  interval: number;
  start_date: string;
  end_date: string | null;
}

export const api = {
  register: (data: { username: string; email: string; password: string }) =>
    request<AuthResponse>("POST", "/auth/register/", data),
  login: (data: { username: string; password: string }) => request<AuthResponse>("POST", "/auth/login/", data),
  logout: () => request<null>("POST", "/auth/logout/"),
  me: () => request<User>("GET", "/auth/me/"),

  summary: (params: DateRange) => request<Summary>("GET", `/summary/${qs({ ...params })}`),

  categories: (params?: DateRange) => request<Category[]>("GET", `/categories/${qs({ ...params })}`),
  createCategory: (data: CategoryInput) => request<Category>("POST", "/categories/", data),
  updateCategory: (id: number, data: Partial<CategoryInput>) => request<Category>("PATCH", `/categories/${id}/`, data),
  deleteCategory: (id: number) => request<null>("DELETE", `/categories/${id}/`),

  createTag: (data: { category: number; name: string }) => request<Tag>("POST", "/tags/", data),
  updateTag: (id: number, data: { name: string }) => request<Tag>("PATCH", `/tags/${id}/`, data),
  deleteTag: (id: number) => request<null>("DELETE", `/tags/${id}/`),

  transactions: (params?: Partial<DateRange> & { category?: number }) =>
    request<Transaction[]>("GET", `/transactions/${qs(params)}`),
  createTransaction: (data: TransactionInput) => request<Transaction>("POST", "/transactions/", data),
  updateTransaction: (id: number, data: Partial<TransactionInput>) =>
    request<Transaction>("PATCH", `/transactions/${id}/`, data),
  deleteTransaction: (id: number) => request<null>("DELETE", `/transactions/${id}/`),

  recurring: () => request<RecurringRule[]>("GET", "/recurring/"),
  createRecurring: (data: RecurringInput) => request<RecurringRule>("POST", "/recurring/", data),
  updateRecurring: (id: number, data: Partial<RecurringInput> & { active?: boolean }) =>
    request<RecurringRule>("PATCH", `/recurring/${id}/`, data),
  deleteRecurring: (id: number) => request<null>("DELETE", `/recurring/${id}/`),
};

/** Error message of anything thrown by `api`. */
export const errorMessage = (err: unknown): string => (err instanceof Error ? err.message : String(err));
