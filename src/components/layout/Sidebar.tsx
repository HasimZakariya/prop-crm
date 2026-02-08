import { useState, useMemo } from 'react';
import { Search, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useShallow } from 'zustand/react/shallow';
import { currentAgent } from '../../data/mockData';
import type { Conversation } from '../../types';
import { format, isToday, isYesterday, isThisWeek } from 'date-fns';
import { ru } from 'date-fns/locale';

// Цвета для аватаров — как в Telegram
const avatarColors = [
  '#FF6B6B', '#FF8E53', '#FFC300', '#2ECC71',
  '#1ABC9C', '#3498DB', '#9B59B6', '#E91E63',
  '#00BCD4', '#FF5722', '#607D8B', '#795548',
];

function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function tgTime(date: Date) {
  if (isToday(date)) return format(date, 'HH:mm');
  if (isYesterday(date)) return 'Вчера';
  if (isThisWeek(date, { locale: ru })) return format(date, 'EEEEEE', { locale: ru });
  return format(date, 'dd.MM.yyyy');
}

function ConvItem({ conv, isSelected, onClick }: { conv: Conversation; isSelected: boolean; onClick: () => void }) {
  const lastMsg = conv.messages[conv.messages.length - 1];
  const { selectedConvIds, toggleSelectConv } = useAppStore(useShallow(s => ({
    selectedConvIds: s.selectedConvIds,
    toggleSelectConv: s.toggleSelectConv,
  })));

  const avatarColor = getAvatarColor(conv.client.name);
  const initials = getInitials(conv.client.name);

  return (
    <div>
      <button
        onClick={onClick}
        className={`w-full text-left transition-colors duration-100 ${
          isSelected ? 'bg-[var(--accent)]/20' : 'hover:bg-[var(--bg-tertiary)]'
        } relative`}
      >
        {selectedConvIds.length > 0 && (
          <input
            type="checkbox"
            checked={selectedConvIds.includes(conv.id)}
            onChange={e => { e.stopPropagation(); toggleSelectConv(conv.id); }}
            onClick={e => e.stopPropagation()}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 accent-[var(--accent)]"
          />
        )}
        <div className="px-4 py-2.5 flex items-center gap-3">
          {/* Avatar — Telegram style */}
          <div className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-base font-bold text-white select-none"
            style={{ background: avatarColor }}>
            {initials}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Row 1: name + time */}
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {conv.client.name}
              </span>
              <span className="text-xs text-[var(--text-muted)] flex-shrink-0">
                {tgTime(conv.updatedAt)}
              </span>
            </div>
            {/* Row 2: preview + unread badge */}
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-[var(--text-muted)] truncate flex-1">
                {lastMsg?.sender === 'agent' ? <span className="text-[var(--accent)]">Вы: </span> : null}
                {lastMsg?.content}
              </p>
              {conv.unreadCount > 0 && (
                <span className="flex-shrink-0 min-w-5 h-5 bg-[var(--accent)] text-white text-xs rounded-full flex items-center justify-center font-semibold px-1.5">
                  {conv.unreadCount}
                </span>
              )}
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}

const platformLabels: Record<string, string> = { all: 'Все', telegram: 'TG', instagram: 'IG', whatsapp: 'WA' };
const statusLabels: Record<string, string> = { all: 'Все', new: 'Новый', active: 'Активен', closed: 'Закрыт' };

export default function Sidebar() {
  const {
    conversations, selectedId, selectConversation,
    sidebarCollapsed, setSidebarCollapsed,
    sortBy,
    searchQuery, setSearchQuery,
    platformFilter, setPlatformFilter,
    statusFilter, setStatusFilter,
    onlyMine, setOnlyMine,
    onlyUnanswered, setOnlyUnanswered,
    tagFilter,
    selectedConvIds, clearSelectedConvs,
    bulkChangeStatus,
  } = useAppStore();

  const [showFilters, setShowFilters] = useState(false);
  const [showStarred, setShowStarred] = useState(false);

  // Sort, filter & group — memoized to avoid heavy re-computation on every render
  const { filtered } = useMemo(() => {
    let filtered = [...conversations];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(c =>
        c.client.name.toLowerCase().includes(q) ||
        c.client.username.toLowerCase().includes(q) ||
        c.messages.some(m => m.content.toLowerCase().includes(q))
      );
    }
    if (platformFilter !== 'all') filtered = filtered.filter(c => c.client.platform === platformFilter);
    if (statusFilter !== 'all') filtered = filtered.filter(c => c.status === statusFilter);
    if (tagFilter !== 'all') filtered = filtered.filter(c => c.tags.includes(tagFilter));
    if (onlyMine) filtered = filtered.filter(c => c.assignedAgentId === currentAgent.id);
    if (onlyUnanswered) filtered = filtered.filter(c => {
      const lastMsg = c.messages[c.messages.length - 1];
      return lastMsg && lastMsg.sender === 'client';
    });
    if (showStarred) filtered = filtered.filter(c => c.isStarred);

    filtered.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      if (sortBy === 'time') return b.updatedAt.getTime() - a.updatedAt.getTime();
      if (sortBy === 'priority') {
        const p: Record<string, number> = { high: 0, normal: 1, low: 2 };
        return (p[a.priority] ?? 1) - (p[b.priority] ?? 1);
      }
      if (sortBy === 'platform') return a.client.platform.localeCompare(b.client.platform);
      return 0;
    });

    return { filtered };
  }, [conversations, searchQuery, platformFilter, statusFilter, sortBy, tagFilter, onlyMine, onlyUnanswered, showStarred]);

  // Mini (collapsed) sidebar
  if (sidebarCollapsed) {
    return (
      <div className="w-14 flex-shrink-0 bg-[var(--bg-secondary)] border-r border-[var(--border)] flex flex-col items-center py-3 gap-2">
        <button onClick={() => setSidebarCollapsed(false)} className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors p-1.5">
          <ChevronRight size={16} />
        </button>
        {conversations.filter(c => c.status === 'new' || c.unreadCount > 0).slice(0, 7).map(c => (
          <button key={c.id} onClick={() => selectConversation(c.id)}
            className="relative w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
            style={{ background: getAvatarColor(c.client.name) }}>
            {getInitials(c.client.name)}
            {c.unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 bg-[var(--accent)] text-white text-[8px] rounded-full flex items-center justify-center px-0.5 font-bold">{c.unreadCount}</span>
            )}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="w-72 flex-shrink-0 bg-[var(--bg-secondary)] border-r border-[var(--border)] flex flex-col h-full">
      {/* Search header — Telegram style */}
      <div className="px-3 py-2 border-b border-[var(--border)] flex-shrink-0 flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Поиск"
            className="w-full bg-[var(--bg-tertiary)] text-[var(--text-primary)] text-sm pl-9 pr-3 py-2 rounded-xl outline-none focus:ring-1 focus:ring-[var(--accent)] placeholder:text-[var(--text-muted)] transition-shadow"
          />
        </div>
        <button onClick={() => setShowFilters(!showFilters)}
          className={`p-2 rounded-xl transition-colors flex-shrink-0 ${showFilters ? 'text-[var(--accent)] bg-[var(--accent)]/10' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'}`}>
          <Filter size={15} />
        </button>
        <button onClick={() => setSidebarCollapsed(true)}
          className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors flex-shrink-0">
          <ChevronLeft size={15} />
        </button>
      </div>


      {/* Filters */}
      {showFilters && (
        <div className="px-3 py-2 border-b border-[var(--border)] space-y-1.5 flex-shrink-0">
          <div className="flex gap-1 flex-wrap">
            {[
              { label: 'Мои', active: onlyMine, onClick: () => setOnlyMine(!onlyMine) },
              { label: 'Без ответа', active: onlyUnanswered, onClick: () => setOnlyUnanswered(!onlyUnanswered) },
              { label: '⭐', active: showStarred, onClick: () => setShowStarred(!showStarred) },
            ].map(f => (
              <button key={f.label} onClick={f.onClick}
                className={`text-[10px] px-2 py-0.5 rounded-full border transition-colors ${f.active ? 'bg-[var(--accent)] text-white border-[var(--accent)]' : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'}`}>
                {f.label}
              </button>
            ))}
          </div>
          <div className="flex gap-1 flex-wrap">
            {(['all', 'telegram', 'instagram', 'whatsapp'] as const).map(p => (
              <button key={p} onClick={() => setPlatformFilter(p)}
                className={`text-[10px] px-2 py-0.5 rounded-full transition-colors ${
                  platformFilter === p ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:bg-[var(--border)]'
                }`}>
                {platformLabels[p]}
              </button>
            ))}
          </div>
          <div className="flex gap-1 flex-wrap">
            {(['all', 'new', 'active', 'closed'] as const).map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`text-[10px] px-2 py-0.5 rounded-full transition-colors ${
                  statusFilter === s ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:bg-[var(--border)]'
                }`}>
                {statusLabels[s]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto relative">
        {filtered.length === 0 && (
          <div className="py-12 text-center px-4 animate-fade-in">
            <div className="w-12 h-12 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center mx-auto mb-3">
              <Search size={20} className="text-[var(--text-muted)]" />
            </div>
            <p className="text-[var(--text-secondary)] text-sm">Диалогов не найдено</p>
            <p className="text-[var(--text-muted)] text-xs mt-1">Попробуйте изменить фильтры</p>
          </div>
        )}

        {filtered.map(conv => (
          <ConvItem
            key={conv.id}
            conv={conv}
            isSelected={conv.id === selectedId}
            onClick={() => selectConversation(conv.id)}
          />
        ))}

        {/* Gradient fade */}
        {filtered.length > 5 && (
          <div className="sticky bottom-0 h-8 pointer-events-none" style={{
            background: 'linear-gradient(to bottom, transparent, var(--bg-secondary))'
          }} />
        )}
      </div>

      {/* Bulk action panel */}
      {selectedConvIds.length > 0 && (
        <div className="border-t border-[var(--border)] p-2 bg-[var(--bg-secondary)] animate-slide-up">
          <p className="text-[10px] text-[var(--text-muted)] mb-1.5 px-1">Выбрано: {selectedConvIds.length}</p>
          <div className="flex gap-1 flex-wrap">
            <button onClick={() => bulkChangeStatus(selectedConvIds, 'active')}
              className="text-[10px] px-2 py-1 bg-[var(--accent)] text-white rounded-lg hover:bg-[var(--accent-hover)]">
              В работу
            </button>
            <button onClick={() => bulkChangeStatus(selectedConvIds, 'closed')}
              className="text-[10px] px-2 py-1 bg-green-900/40 text-green-400 rounded-lg hover:bg-green-900/60">
              Закрыть
            </button>
            <button onClick={() => clearSelectedConvs()}
              className="text-[10px] px-2 py-1 bg-[var(--bg-tertiary)] text-[var(--text-muted)] rounded-lg hover:bg-[var(--border)] ml-auto">
              ✕ Снять
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
