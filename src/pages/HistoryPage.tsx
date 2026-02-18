import { useState } from 'react';
import { Search } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useNavigate } from 'react-router-dom';
import PlatformIcon from '../components/PlatformIcon';
import { mockAgents } from '../data/mockData';
import { format } from 'date-fns';

export default function HistoryPage() {
  const { conversations, selectConversation } = useAppStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const closed = conversations.filter(c => c.status === 'closed').filter(c =>
    !search || c.client.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg-primary)]">
      <div className="max-w-4xl mx-auto p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[var(--text-primary)] text-xl font-bold">История</h1>
            <p className="text-[var(--text-muted)] text-sm">Архив закрытых диалогов</p>
          </div>
        </div>
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск в архиве..."
            className="w-full bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-primary)] text-xs pl-8 pr-3 py-2 rounded-lg outline-none focus:ring-1 focus:ring-[var(--accent)] placeholder:text-[var(--text-muted)]" />
        </div>
        <div className="space-y-2">
          {closed.map(conv => {
            const agent = conv.assignedAgentId ? mockAgents.find(a => a.id === conv.assignedAgentId) : null;
            return (
              <button key={conv.id} onClick={() => { selectConversation(conv.id); navigate('/'); }}
                className="w-full bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4 text-left hover:bg-[var(--bg-tertiary)] transition-colors">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-sm font-bold text-[var(--text-secondary)]">
                      {conv.client.name.charAt(0)}
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5"><PlatformIcon platform={conv.client.platform} size={13} /></div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-medium text-[var(--text-primary)]">{conv.client.name}</span>
                      {agent && <span className="text-xs" style={{ color: agent.color }}>{agent.initials}</span>}
                      <span className="text-xs bg-gray-800 text-gray-500 px-1.5 py-0.5 rounded-full">Закрыт</span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      {conv.messages.length > 0 ? conv.messages[conv.messages.length - 1].content : 'Нет сообщений'}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs text-[var(--text-muted)]">{conv.closedAt ? format(conv.closedAt, 'dd.MM.yy HH:mm') : ''}</p>
                    <p className="text-xs text-[var(--text-muted)]">{conv.messages.length} сообщ.</p>
                  </div>
                </div>
                {conv.tags.length > 0 && (
                  <div className="flex gap-1 mt-2 flex-wrap">
                    {conv.tags.map(t => (
                      <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-tertiary)] text-[var(--text-muted)]">#{t}</span>
                    ))}
                  </div>
                )}
              </button>
            );
          })}
          {closed.length === 0 && (
            <div className="py-12 text-center text-[var(--text-muted)] text-sm">Закрытых диалогов нет</div>
          )}
        </div>
      </div>
    </div>
  );
}
