// lib/api.ts
const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("chat_token");
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: { email: string; username: string; full_name: string; password: string }) =>
    request<{ access_token: string; user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<{ access_token: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  me: () => request<User>("/api/auth/me"),
};

// ── Projects ──────────────────────────────────────────────────────────────────
export const projectsApi = {
  list: () => request<Project[]>("/api/projects/"),

  create: (data: { name: string; description?: string; icon?: string; color?: string }) =>
    request<Project>("/api/projects/", { method: "POST", body: JSON.stringify(data) }),

  getMembers: (projectId: string) =>
    request<Member[]>(`/api/projects/${projectId}/members`),

  markRead: (projectId: string) =>
    request<void>(`/api/projects/${projectId}/read`, { method: "POST" }),
};

// ── Messages ──────────────────────────────────────────────────────────────────
export const messagesApi = {
  list: (projectId: string, before?: string) =>
    request<Message[]>(
      `/api/messages/${projectId}${before ? `?before=${before}` : ""}`
    ),

  send: (projectId: string, content: string) =>
    request<Message>(`/api/messages/${projectId}`, {
      method: "POST",
      body: JSON.stringify({ content }),
    }),

  edit: (messageId: string, content: string) =>
    request<Message>(`/api/messages/${messageId}`, {
      method: "PATCH",
      body: JSON.stringify({ content }),
    }),

  delete: (messageId: string) =>
    request<void>(`/api/messages/${messageId}`, { method: "DELETE" }),

  toggleReaction: (messageId: string, emoji: string) =>
    request<{ action: string }>(`/api/messages/${messageId}/reactions/${emoji}`, {
      method: "POST",
    }),
};

// ── Types ─────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  username: string;
  full_name: string;
  avatar_url?: string;
  is_online?: boolean;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  unread_count: number;
  created_at: string;
}

export interface Message {
  id: string;
  content: string;
  user_id: string;
  username: string;
  full_name: string;
  avatar_url?: string;
  edited: boolean;
  edited_at?: string;
  created_at: string;
  reactions: Reaction[];
}

export interface Reaction {
  emoji: string;
  count: number;
  users: string[];
}

export interface Member {
  id: string;
  username: string;
  full_name: string;
  avatar_url?: string;
  is_online: boolean;
  role: string;
}
