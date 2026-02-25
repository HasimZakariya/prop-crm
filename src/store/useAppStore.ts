import { create } from 'zustand';
import type {
  Conversation, ConversationStatus, Message, Priority,
  TagConfig, Notification, Template, InternalNote, Reaction
} from '../types';
import type { AgentOut, ConversationOut, MessageOut } from '../services/api';
import {
  mockTagConfigs, mockNotifications,
  mockTemplates, currentAgent as mockCurrentAgent
} from '../data/mockData';

function mapMessage(m: MessageOut, convId: string): Message {
  return {
    id: String(m.id),
    conversationId: convId,
    content: m.content,
    sender: m.sender as 'client' | 'agent',
    timestamp: new Date(m.created_at),
    read: true,
    isInternal: m.is_internal,
    isPinned: m.is_pinned,
    isEdited: m.is_edited,
    deliveryStatus: m.delivery_status as Message['deliveryStatus'],
  };
}

function mapConversation(c: ConversationOut): Conversation {
  const convId = String(c.id);
  const msgs = c.messages.map(m => mapMessage(m, convId));
  return {
    id: convId,
    client: {
      id: String(c.client.id),
      name: c.client.name,
      username: c.client.username ?? c.client.name,
      platform: c.platform as 'telegram' | 'instagram' | 'whatsapp',
      platformId: c.client.platform_id,
      joinedAt: c.created_at,
      country: c.client.country ?? '',
      isVip: c.client.is_vip,
    },
    messages: msgs,
    status: c.status as ConversationStatus,
    assignedAgentId: c.assigned_agent_id ? String(c.assigned_agent_id) : undefined,
    unreadCount: c.unread_count,
    tags: c.tags,
    priority: (c.priority ?? 'normal') as 'high' | 'normal' | 'low',
    isPinned: c.is_pinned,
    isStarred: c.is_starred,
    isLocked: c.is_locked,
    slaDeadline: c.sla_deadline ? new Date(c.sla_deadline) : undefined,
    closedAt: c.closed_at ? new Date(c.closed_at) : undefined,
    createdAt: new Date(c.created_at),
    updatedAt: new Date(c.updated_at),
  };
}

export type SortBy = 'time' | 'priority' | 'platform';
export type ThemeMode = 'dark' | 'light';

interface UndoEntry {
  type: 'status_change' | 'delete_message' | 'remove_tag';
  conversationId: string;
  payload: unknown;
}

interface AppState {
  // Theme
  theme: ThemeMode;
  zoom: number;
  toggleTheme: () => void;
  setZoom: (z: number) => void;

  // Conversations
  conversations: Conversation[];
  selectedId: string | null;
  sidebarCollapsed: boolean;
  rightPanelCollapsed: boolean;
  sortBy: SortBy;
  searchQuery: string;
  platformFilter: string;
  statusFilter: string;
  agentFilter: string;
  tagFilter: string;
  onlyMine: boolean;
  onlyUnanswered: boolean;
  selectedConvIds: string[];
  sidebarViewMode: 'list' | 'cards';
  compactMode: boolean;
  savedViews: import('../types').SavedView[];
  isFullscreen: boolean;
  undoStack: UndoEntry[];

  selectConversation: (id: string | null) => void;
  setSidebarCollapsed: (v: boolean) => void;
  setRightPanelCollapsed: (v: boolean) => void;
  setSortBy: (s: SortBy) => void;
  setSearchQuery: (q: string) => void;
  setPlatformFilter: (p: string) => void;
  setStatusFilter: (s: string) => void;
  setAgentFilter: (a: string) => void;
  setTagFilter: (t: string) => void;
  setOnlyMine: (v: boolean) => void;
  setOnlyUnanswered: (v: boolean) => void;
  toggleSelectConv: (id: string) => void;
  clearSelectedConvs: () => void;
  bulkChangeStatus: (ids: string[], status: import('../types').ConversationStatus) => void;
  bulkAssignAgent: (ids: string[], agentId: string) => void;
  bulkAddTag: (ids: string[], tag: string) => void;
  setSidebarViewMode: (m: 'list' | 'cards') => void;
  setCompactMode: (v: boolean) => void;
  addSavedView: (v: Omit<import('../types').SavedView, 'id'>) => void;
  deleteSavedView: (id: string) => void;
  starConversation: (id: string) => void;
  lockConversation: (id: string, locked: boolean) => void;
  pinMessage: (convId: string, msgId: string) => void;
  duplicateTemplate: (id: string) => void;
  clearAllNotifications: () => void;
  exportConversationTxt: (convId: string) => void;
  setFullscreen: (v: boolean) => void;
  reorderConversations: (from: number, to: number) => void;
  pinConversation: (id: string) => void;
  mergeTwoDrafts: (id1: string, id2: string) => void;

  // Messages
  sendMessage: (convId: string, content: string) => void;
  sendInternalNote: (convId: string, content: string) => void;
  editMessage: (convId: string, msgId: string, content: string) => void;
  deleteMessage: (convId: string, msgId: string) => void;
  addReaction: (convId: string, msgId: string, emoji: string) => void;
  drafts: Record<string, string>;
  setDraft: (convId: string, text: string) => void;

  // Status
  changeStatus: (convId: string, status: ConversationStatus) => void;
  assignAgent: (convId: string, agentId: string) => void;
  changePriority: (convId: string, priority: Priority) => void;

  // Tags
  tagConfigs: TagConfig[];
  addTag: (convId: string, tag: string) => void;
  removeTag: (convId: string, tag: string) => void;
  addTagConfig: (tag: TagConfig) => void;
  updateTagConfig: (id: string, updates: Partial<TagConfig>) => void;
  deleteTagConfig: (id: string) => void;

  // Notifications
  notifications: Notification[];
  notificationsOpen: boolean;
  soundEnabled: boolean;
  dndMode: boolean;
  setNotificationsOpen: (v: boolean) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  toggleSound: () => void;
  toggleDnd: () => void;
  addNotification: (n: Omit<Notification, 'id' | 'createdAt'>) => void;

  // Templates
  templates: Template[];
  addTemplate: (t: Omit<Template, 'id' | 'usageCount'>) => void;
  updateTemplate: (id: string, updates: Partial<Template>) => void;
  deleteTemplate: (id: string) => void;
  incrementTemplateUsage: (id: string) => void;

  // Global search
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;

  // Undo
  undo: () => void;

  // Backend integration
  currentAgent: AgentOut | null;
  setCurrentAgent: (agent: AgentOut | null) => void;
  loadFromBackend: (convs: ConversationOut[]) => void;
  addIncomingMessage: (msg: MessageOut) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  theme: 'dark',
  zoom: 100,
  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    set({ theme: next });
    document.documentElement.classList.toggle('light', next === 'light');
  },
  setZoom: (zoom) => set({ zoom }),

  currentAgent: null,
  setCurrentAgent: (agent) => set({ currentAgent: agent }),
  loadFromBackend: (convs) => set({ conversations: convs.map(mapConversation) }),
  addIncomingMessage: (msg) => {
    const convId = String(msg.conversation_id);
    const mapped = mapMessage(msg, convId);
    set(s => ({
      conversations: s.conversations.map(c =>
        c.id === convId ? {
          ...c,
          messages: [...c.messages, mapped],
          unreadCount: s.selectedId === convId ? 0 : c.unreadCount + 1,
          updatedAt: new Date(msg.created_at),
        } : c
      ),
    }));
  },

  conversations: [],
  selectedId: null,
  sidebarCollapsed: false,
  rightPanelCollapsed: false,
  sortBy: 'time',
  searchQuery: '',
  platformFilter: 'all',
  statusFilter: 'all',
  agentFilter: 'all',
  tagFilter: 'all',
  onlyMine: false,
  onlyUnanswered: false,
  selectedConvIds: [],
  sidebarViewMode: 'list',
  compactMode: false,
  savedViews: [],
  isFullscreen: false,
  undoStack: [],
  drafts: {},

  selectConversation: (id) => {
    if (id) {
      set(s => ({
        selectedId: id,
        conversations: s.conversations.map(c =>
          c.id === id ? { ...c, unreadCount: 0 } : c
        ),
      }));
    } else {
      set({ selectedId: null });
    }
  },
  setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
  setRightPanelCollapsed: (v) => set({ rightPanelCollapsed: v }),
  setSortBy: (sortBy) => set({ sortBy }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setPlatformFilter: (platformFilter) => set({ platformFilter }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  setAgentFilter: (agentFilter) => set({ agentFilter }),
  setTagFilter: (tagFilter) => set({ tagFilter }),
  setOnlyMine: (onlyMine) => set({ onlyMine }),
  setOnlyUnanswered: (onlyUnanswered) => set({ onlyUnanswered }),
  toggleSelectConv: (id) => set(s => ({
    selectedConvIds: s.selectedConvIds.includes(id)
      ? s.selectedConvIds.filter(x => x !== id)
      : [...s.selectedConvIds, id],
  })),
  clearSelectedConvs: () => set({ selectedConvIds: [] }),
  bulkChangeStatus: (ids, status) => set(s => ({
    conversations: s.conversations.map(c =>
      ids.includes(c.id) ? { ...c, status, updatedAt: new Date() } : c
    ),
    selectedConvIds: [],
  })),
  bulkAssignAgent: (ids, agentId) => set(s => ({
    conversations: s.conversations.map(c =>
      ids.includes(c.id) ? { ...c, assignedAgentId: agentId, updatedAt: new Date() } : c
    ),
    selectedConvIds: [],
  })),
  bulkAddTag: (ids, tag) => set(s => ({
    conversations: s.conversations.map(c =>
      ids.includes(c.id) && !c.tags.includes(tag) ? { ...c, tags: [...c.tags, tag] } : c
    ),
    selectedConvIds: [],
  })),
  setSidebarViewMode: (sidebarViewMode) => set({ sidebarViewMode }),
  setCompactMode: (compactMode) => set({ compactMode }),
  addSavedView: (v) => set(s => ({
    savedViews: [...s.savedViews, { ...v, id: `view_${Date.now()}` }],
  })),
  deleteSavedView: (id) => set(s => ({
    savedViews: s.savedViews.filter(v => v.id !== id),
  })),
  starConversation: (id) => set(s => ({
    conversations: s.conversations.map(c =>
      c.id === id ? { ...c, isStarred: !c.isStarred } : c
    ),
  })),
  lockConversation: (id, locked) => set(s => ({
    conversations: s.conversations.map(c =>
      c.id === id ? { ...c, isLocked: locked } : c
    ),
  })),
  pinMessage: (convId, msgId) => set(s => ({
    conversations: s.conversations.map(c =>
      c.id === convId ? {
        ...c,
        pinnedMessageId: c.pinnedMessageId === msgId ? undefined : msgId,
        messages: c.messages.map(m => ({
          ...m,
          isPinned: m.id === msgId ? (c.pinnedMessageId !== msgId) : false,
        })),
      } : c
    ),
  })),
  duplicateTemplate: (id) => {
    const tpl = get().templates.find(t => t.id === id);
    if (!tpl) return;
    set(s => ({
      templates: [...s.templates, { ...tpl, id: `tp_${Date.now()}`, name: tpl.name + ' (копия)', usageCount: 0 }],
    }));
  },
  clearAllNotifications: () => set({ notifications: [] }),
  exportConversationTxt: (convId) => {
    const conv = get().conversations.find(c => c.id === convId);
    if (!conv) return;
    const lines = conv.messages
      .filter(m => !m.isInternal)
      .map(m => {
        const time = m.timestamp.toLocaleString('ru-RU', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' });
        const who = m.sender === 'agent' ? 'Агент' : conv.client.name;
        return `[${time}] ${who}: ${m.content}`;
      });
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `dialog_${conv.client.name}_${conv.id}.txt`; a.click();
    URL.revokeObjectURL(url);
  },
  setFullscreen: (isFullscreen) => set({ isFullscreen }),

  reorderConversations: (from, to) => {
    if (from === -1 || to === -1 || from === to) return;
    set(s => {
      const arr = [...s.conversations];
      const [item] = arr.splice(from, 1);
      arr.splice(to, 0, item);
      return { conversations: arr };
    });
  },

  pinConversation: (id) => {
    set(s => ({
      conversations: s.conversations.map(c =>
        c.id === id ? { ...c, isPinned: !c.isPinned } : c
      ),
    }));
  },

  mergeTwoDrafts: (_id1: string, _id2: string) => { /* TODO: backend required */ },

  sendMessage: (convId, content) => {
    const tempId = `msg_${Date.now()}`;
    const newMsg: Message = {
      id: tempId,
      conversationId: convId,
      content,
      sender: 'agent',
      agentId: mockCurrentAgent.id,
      timestamp: new Date(),
      read: true,
      deliveryStatus: 'sending',
    };
    set(s => ({
      conversations: s.conversations.map(c =>
        c.id === convId ? {
          ...c,
          messages: [...c.messages, newMsg],
          status: c.status === 'new' ? 'active' : c.status,
          assignedAgentId: c.assignedAgentId ?? mockCurrentAgent.id,
          updatedAt: new Date(),
          takenAt: c.takenAt ?? new Date(),
        } : c
      ),
      drafts: { ...s.drafts, [convId]: '' },
    }));
    // Call backend API
    import('../services/api').then(({ conversationsApi }) => {
      conversationsApi.sendMessage(Number(convId), content, false)
        .then((saved) => {
          set(s => ({
            conversations: s.conversations.map(c =>
              c.id === convId ? {
                ...c,
                messages: c.messages.map(m =>
                  m.id === tempId ? { ...m, id: String(saved.id), deliveryStatus: 'delivered' as const } : m
                ),
              } : c
            ),
          }));
        })
        .catch(() => {
          // Keep optimistic message on failure
          set(s => ({
            conversations: s.conversations.map(c =>
              c.id === convId ? {
                ...c,
                messages: c.messages.map(m =>
                  m.id === tempId ? { ...m, deliveryStatus: 'sent' as const } : m
                ),
              } : c
            ),
          }));
        });
    });
  },

  sendInternalNote: (convId, content) => {
    const note: InternalNote = {
      id: `note_${Date.now()}`,
      content,
      agentId: mockCurrentAgent.id,
      createdAt: new Date(),
    };
    set(s => ({
      conversations: s.conversations.map(c =>
        c.id === convId ? {
          ...c,
          internalNotes: [...(c.internalNotes ?? []), note],
          updatedAt: new Date(),
        } : c
      ),
    }));
    import('../services/api').then(({ conversationsApi }) => {
      conversationsApi.sendMessage(Number(convId), content, true).catch(() => {});
    });
  },

  editMessage: (convId, msgId, content) => {
    set(s => ({
      conversations: s.conversations.map(c =>
        c.id === convId ? {
          ...c,
          messages: c.messages.map(m =>
            m.id === msgId ? { ...m, content, isEdited: true } : m
          ),
        } : c
      ),
    }));
  },

  deleteMessage: (convId, msgId) => {
    set(s => ({
      conversations: s.conversations.map(c =>
        c.id === convId ? {
          ...c,
          messages: c.messages.map(m =>
            m.id === msgId ? { ...m, isDeleted: true, content: 'Сообщение удалено' } : m
          ),
        } : c
      ),
    }));
  },

  addReaction: (convId, msgId, emoji) => {
    const reaction: Reaction = { emoji, agentId: mockCurrentAgent.id };
    set(s => ({
      conversations: s.conversations.map(c =>
        c.id === convId ? {
          ...c,
          messages: c.messages.map(m =>
            m.id === msgId ? {
              ...m,
              reactions: [...(m.reactions ?? []).filter(r => r.agentId !== mockCurrentAgent.id), reaction],
            } : m
          ),
        } : c
      ),
    }));
  },

  setDraft: (convId, text) => {
    set(s => ({ drafts: { ...s.drafts, [convId]: text } }));
  },

  changeStatus: (convId, status) => {
    const prev = get().conversations.find(c => c.id === convId);
    if (prev) {
      set(s => ({
        undoStack: [...s.undoStack.slice(-9), { type: 'status_change', conversationId: convId, payload: prev.status }],
        conversations: s.conversations.map(c =>
          c.id === convId ? {
            ...c, status, updatedAt: new Date(),
            closedAt: status === 'closed' ? new Date() : c.closedAt,
            statusHistory: [...(c.statusHistory ?? []), { status, agentId: mockCurrentAgent.id, timestamp: new Date() }],
          } : c
        ),
      }));
      import('../services/api').then(({ conversationsApi }) => {
        conversationsApi.changeStatus(Number(convId), status).catch(() => {});
      });
    }
  },

  assignAgent: (convId, agentId) => {
    set(s => ({
      conversations: s.conversations.map(c =>
        c.id === convId ? { ...c, assignedAgentId: agentId, updatedAt: new Date() } : c
      ),
    }));
    import('../services/api').then(({ conversationsApi }) => {
      conversationsApi.assignAgent(Number(convId), Number(agentId)).catch(() => {});
    });
  },

  changePriority: (convId, priority) => {
    set(s => ({
      conversations: s.conversations.map(c =>
        c.id === convId ? { ...c, priority } : c
      ),
    }));
  },

  tagConfigs: mockTagConfigs,
  addTag: (convId, tag) => {
    set(s => ({
      conversations: s.conversations.map(c =>
        c.id === convId && !c.tags.includes(tag) ? { ...c, tags: [...c.tags, tag] } : c
      ),
    }));
  },
  removeTag: (convId, tag) => {
    set(s => ({
      conversations: s.conversations.map(c =>
        c.id === convId ? { ...c, tags: c.tags.filter(t => t !== tag) } : c
      ),
    }));
  },
  addTagConfig: (tag) => set(s => ({ tagConfigs: [...s.tagConfigs, tag] })),
  updateTagConfig: (id, updates) => set(s => ({ tagConfigs: s.tagConfigs.map(t => t.id === id ? { ...t, ...updates } : t) })),
  deleteTagConfig: (id) => set(s => ({ tagConfigs: s.tagConfigs.filter(t => t.id !== id) })),

  notifications: mockNotifications,
  notificationsOpen: false,
  soundEnabled: true,
  dndMode: false,
  setNotificationsOpen: (v) => set({ notificationsOpen: v }),
  markNotificationRead: (id) => set(s => ({
    notifications: s.notifications.map(n => n.id === id ? { ...n, read: true } : n),
  })),
  markAllNotificationsRead: () => set(s => ({
    notifications: s.notifications.map(n => ({ ...n, read: true })),
  })),
  toggleSound: () => set(s => ({ soundEnabled: !s.soundEnabled })),
  toggleDnd: () => set(s => ({ dndMode: !s.dndMode })),
  addNotification: (n) => {
    const newN: Notification = { ...n, id: `notif_${Date.now()}`, createdAt: new Date() };
    set(s => ({ notifications: [newN, ...s.notifications].slice(0, 100) }));
  },

  templates: mockTemplates,
  addTemplate: (t) => set(s => ({
    templates: [...s.templates, { ...t, id: `tp_${Date.now()}`, usageCount: 0 }],
  })),
  updateTemplate: (id, updates) => set(s => ({
    templates: s.templates.map(t => t.id === id ? { ...t, ...updates } : t),
  })),
  deleteTemplate: (id) => set(s => ({ templates: s.templates.filter(t => t.id !== id) })),
  incrementTemplateUsage: (id) => set(s => ({
    templates: s.templates.map(t => t.id === id ? { ...t, usageCount: t.usageCount + 1 } : t),
  })),

  searchOpen: false,
  setSearchOpen: (v) => set({ searchOpen: v }),

  undo: () => {
    const { undoStack, conversations } = get();
    if (!undoStack.length) return;
    const last = undoStack[undoStack.length - 1];
    const newStack = undoStack.slice(0, -1);
    if (last.type === 'status_change') {
      set({
        conversations: conversations.map(c =>
          c.id === last.conversationId ? { ...c, status: last.payload as ConversationStatus } : c
        ),
        undoStack: newStack,
      });
    } else if (last.type === 'delete_message') {
      // For message deletion undo, we'd need to store the full message — skip for now
      set({ undoStack: newStack });
    } else {
      set({ undoStack: newStack });
    }
  },
}));
