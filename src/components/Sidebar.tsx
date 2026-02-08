import { useState } from 'react';
import { Search } from 'lucide-react';
import type { Conversation, Platform, ConversationStatus } from '../types';
import { mockAgents } from '../data/mockData';
import PlatformIcon from './PlatformIcon';

interface Props {
  conversations: Conversation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const statusLabels: Record<ConversationStatus, string> = {
  new: 'Новый',
  active: 'В работе',
  closed: 'Закрыт',
};

const statusColors: Record<ConversationStatus, string> = {
  new: 'bg-amber-500',
  active: 'bg-green-500',
  closed: 'bg-gray-500',
};

function timeAgo(date: Date): string {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return 'только что';
  if (diff < 3600) return `${Math.floor(diff / 60)}м`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}ч`;
  return `${Math.floor(diff / 86400)}д`;
}

export default function Sidebar({ conversations, selectedId, onSelect }: Props) {
  const [search, setSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState<Platform | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ConversationStatus | 'all'>('all');

  const filtered = conversations.filter(c => {
    const matchSearch = c.client.name.toLowerCase().includes(search.toLowerCase()) ||
      c.client.username.toLowerCase().includes(search.toLowerCase());
    const matchPlatform = platformFilter === 'all' || c.client.platform === platformFilter;
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchSearch && matchPlatform && matchStatus;
  });

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <div className="w-80 flex-shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-white font-semibold text-lg">Inbox</h1>
          <div className="flex gap-2">
            {totalUnread > 0 && (
              <span className="bg-indigo-600 text-white text-xs px-2 py-0.5 rounded-full">
                {totalUnread} новых
              </span>
            )}
          </div>
        </div>
        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Поиск клиента..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-gray-800 text-gray-300 text-sm pl-8 pr-3 py-2 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 placeholder-gray-600"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="px-4 py-2 border-b border-gray-800 flex gap-1 flex-wrap">
        {(['all', 'telegram', 'instagram', 'whatsapp'] as const).map(p => (
          <button
            key={p}
            onClick={() => setPlatformFilter(p)}
            className={`text-xs px-2 py-1 rounded-md transition-colors ${
              platformFilter === p ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {p === 'all' ? 'Все' : p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
        <div className="w-full h-px" />
        {(['all', 'new', 'active', 'closed'] as const).map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`text-xs px-2 py-1 rounded-md transition-colors ${
              statusFilter === s ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {s === 'all' ? 'Все статусы' : statusLabels[s]}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 && (
          <div className="text-gray-500 text-sm text-center py-10">Диалогов не найдено</div>
        )}
        {filtered.map(conv => {
          const lastMsg = conv.messages[conv.messages.length - 1];
          const agent = conv.assignedAgentId ? mockAgents.find(a => a.id === conv.assignedAgentId) : null;
          const isSelected = conv.id === selectedId;

          return (
            <button
              key={conv.id}
              onClick={() => onSelect(conv.id)}
              className={`w-full text-left px-4 py-3 border-b border-gray-800 transition-colors hover:bg-gray-800/60 ${
                isSelected ? 'bg-gray-800 border-l-2 border-l-indigo-500' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-sm font-medium text-gray-300">
                    {conv.client.name.charAt(0)}
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5">
                    <PlatformIcon platform={conv.client.platform} size={14} />
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className={`text-sm font-medium truncate ${conv.unreadCount > 0 ? 'text-white' : 'text-gray-300'}`}>
                      {conv.client.name}
                    </span>
                    <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                      {timeAgo(conv.updatedAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'text-gray-300' : 'text-gray-500'}`}>
                      {lastMsg.sender === 'agent' ? '↩ ' : ''}{lastMsg.content}
                    </p>
                    {conv.unreadCount > 0 && (
                      <span className="ml-2 bg-indigo-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className={`inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded ${
                      conv.status === 'new' ? 'bg-amber-900/50 text-amber-400' :
                      conv.status === 'active' ? 'bg-green-900/50 text-green-400' :
                      'bg-gray-700 text-gray-500'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusColors[conv.status]}`} />
                      {statusLabels[conv.status]}
                    </span>
                    {agent && (
                      <span
                        className="text-xs px-1.5 py-0.5 rounded text-white"
                        style={{ backgroundColor: agent.color + '33', color: agent.color }}
                      >
                        {agent.initials}
                      </span>
                    )}
                    {conv.tags.map(tag => (
                      <span key={tag} className="text-xs text-gray-500">#{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
