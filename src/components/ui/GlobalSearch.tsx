import { useState, useEffect, useRef } from 'react';
import { Search, MessageSquare, User, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useNavigate } from 'react-router-dom';
import PlatformIcon from '../PlatformIcon';

export default function GlobalSearch() {
  const { searchOpen, setSearchOpen, conversations } = useAppStore();
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState<string[]>(['kyc', 'вывод', 'mt5']);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchOpen) { setQuery(''); setTimeout(() => inputRef.current?.focus(), 50); }
  }, [searchOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setSearchOpen(true); }
      if (e.key === 'Escape') setSearchOpen(false);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [setSearchOpen]);

  if (!searchOpen) return null;

  const q = query.toLowerCase().trim();

  const convResults = q ? conversations.filter(c =>
    c.client.name.toLowerCase().includes(q) ||
    c.client.username.toLowerCase().includes(q) ||
    c.messages.some(m => m.content.toLowerCase().includes(q)) ||
    c.tags.some(t => t.includes(q))
  ).slice(0, 6) : [];

  const seenClientIds = new Set<string>();
  const clientResults = q ? conversations
    .filter(c => c.client.name.toLowerCase().includes(q) || c.client.username.toLowerCase().includes(q))
    .map(c => c.client)
    .filter(c => { if (seenClientIds.has(c.id)) return false; seenClientIds.add(c.id); return true; })
    .slice(0, 4) : [];

  const handleSelect = (convId: string) => {
    if (q) setHistory(h => [q, ...h.filter(x => x !== q)].slice(0, 6));
    setSearchOpen(false);
    navigate('/');
    useAppStore.getState().selectConversation(convId);
  };

  const isEmpty = !q && history.length === 0;
  const noResults = q && convResults.length === 0 && clientResults.length === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4"
      onClick={e => { if (e.target === e.currentTarget) setSearchOpen(false); }}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative w-full max-w-xl bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl shadow-2xl animate-fade-in-scale overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border)]">
          <Search size={16} className="text-[var(--text-muted)]" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Поиск клиентов, сообщений, тегов..."
            className="flex-1 bg-transparent text-[var(--text-primary)] text-sm outline-none placeholder:text-[var(--text-muted)]"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-[var(--text-muted)]"><X size={14} /></button>
          )}
          <kbd className="text-[var(--text-muted)] text-xs border border-[var(--border)] rounded px-1.5 py-0.5">Esc</kbd>
        </div>

        <div className="max-h-80 overflow-y-auto">
          {!q && history.length > 0 && (
            <div className="p-3">
              <p className="text-[var(--text-muted)] text-xs px-2 mb-2">Недавние запросы</p>
              <div className="flex flex-wrap gap-1.5">
                {history.map(h => (
                  <button key={h} onClick={() => setQuery(h)}
                    className="text-xs px-2.5 py-1 bg-[var(--bg-tertiary)] text-[var(--text-secondary)] rounded-full hover:bg-[var(--border)] transition-colors">
                    {h}
                  </button>
                ))}
              </div>
            </div>
          )}

          {convResults.length > 0 && (
            <div>
              <p className="text-[var(--text-muted)] text-xs px-5 py-2">Диалоги</p>
              {convResults.map(conv => {
                const matchingMsg = conv.messages.find(m => m.content.toLowerCase().includes(q));
                return (
                  <button key={conv.id} onClick={() => handleSelect(conv.id)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--bg-tertiary)] transition-colors text-left">
                    <div className="relative flex-shrink-0">
                      <div className="w-8 h-8 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-xs font-medium text-[var(--text-secondary)]">
                        {conv.client.name.charAt(0)}
                      </div>
                      <div className="absolute -bottom-0.5 -right-0.5"><PlatformIcon platform={conv.client.platform} size={12} /></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[var(--text-primary)] text-sm font-medium">{conv.client.name}</p>
                      {matchingMsg && (
                        <p className="text-[var(--text-muted)] text-xs truncate">
                          ...{matchingMsg.content.substring(Math.max(0, matchingMsg.content.toLowerCase().indexOf(q) - 20), matchingMsg.content.toLowerCase().indexOf(q) + 40)}...
                        </p>
                      )}
                    </div>
                    <MessageSquare size={14} className="text-[var(--text-muted)] flex-shrink-0" />
                  </button>
                );
              })}
            </div>
          )}

          {clientResults.length > 0 && (
            <div>
              <p className="text-[var(--text-muted)] text-xs px-5 py-2">Клиенты</p>
              {clientResults.map(client => {
                const conv = conversations.find(c => c.client.id === client.id);
                return (
                  <button key={client.id} onClick={() => conv && handleSelect(conv.id)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--bg-tertiary)] transition-colors text-left">
                    <User size={16} className="text-[var(--text-muted)]" />
                    <div>
                      <p className="text-[var(--text-primary)] text-sm">{client.name}</p>
                      <p className="text-[var(--text-muted)] text-xs">{client.username} · {client.country}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {noResults && (
            <div className="py-10 text-center">
              <Search size={32} className="text-[var(--text-muted)] mx-auto mb-2" />
              <p className="text-[var(--text-secondary)] text-sm">По запросу «{query}» ничего не найдено</p>
              <p className="text-[var(--text-muted)] text-xs mt-1">Попробуйте имя клиента, тег или текст сообщения</p>
            </div>
          )}

          {isEmpty && (
            <div className="py-8 text-center text-[var(--text-muted)] text-sm">
              Начните вводить для поиска
            </div>
          )}
        </div>

        <div className="px-4 py-2 border-t border-[var(--border)] flex items-center gap-4 text-[var(--text-muted)] text-xs">
          <span><kbd className="border border-[var(--border)] rounded px-1">↑↓</kbd> навигация</span>
          <span><kbd className="border border-[var(--border)] rounded px-1">Enter</kbd> выбрать</span>
          <span><kbd className="border border-[var(--border)] rounded px-1">Esc</kbd> закрыть</span>
        </div>
      </div>
    </div>
  );
}
