const BASE_URL = 'http://localhost:8000/api';

function getToken(): string | null {
  return localStorage.getItem('access_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (res.status === 401) {
    localStorage.removeItem('access_token');
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Request failed');
  }

  return res.json();
}

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    request<{ access_token: string; token_type: string; agent: AgentOut }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  me: () => request<AgentOut>('/auth/me'),

  logout: () => request('/auth/logout', { method: 'POST' }),
};

// Conversations
export const conversationsApi = {
  list: () => request<ConversationOut[]>('/conversations/'),

  sendMessage: (convId: number, content: string, is_internal = false) =>
    request<MessageOut>(`/conversations/${convId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content, is_internal }),
    }),

  changeStatus: (convId: number, status: string) =>
    request<{ ok: boolean }>(`/conversations/${convId}/status?status=${status}`, {
      method: 'PATCH',
    }),

  assignAgent: (convId: number, agentId: number) =>
    request<{ ok: boolean }>(`/conversations/${convId}/assign?agent_id=${agentId}`, {
      method: 'PATCH',
    }),
};

// WebSocket
export function createWebSocket(token: string): WebSocket {
  return new WebSocket(`ws://localhost:8000/ws?token=${token}`);
}

// Types matching backend schemas exactly
export interface AgentOut {
  id: number;
  name: string;
  email: string;
  initials: string;
  color: string;
  role: string;
  is_online: boolean;
}

export interface MessageOut {
  id: number;
  conversation_id?: number;
  sender: string;
  agent_id: number | null;
  content: string;
  is_internal: boolean;
  is_edited: boolean;
  is_pinned: boolean;
  delivery_status: string;
  created_at: string;
}

export interface ClientOut {
  id: number;
  name: string;
  username: string | null;
  platform: string;
  platform_id: string;
  country: string | null;
  account_type: string | null;
  funnel_stage: string;
  is_vip: boolean;
}

export interface ConversationOut {
  id: number;
  client: ClientOut;
  assigned_agent_id: number | null;
  platform: string;
  status: string;
  priority: string;
  unread_count: number;
  tags: string[];
  is_pinned: boolean;
  is_starred: boolean;
  is_locked: boolean;
  sla_deadline: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
  messages: MessageOut[];
}
