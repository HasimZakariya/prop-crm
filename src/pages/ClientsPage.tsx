import { useState } from 'react';
import { Search, Download, Star, Ban, ChevronUp, ChevronDown } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useNavigate } from 'react-router-dom';
import PlatformIcon from '../components/PlatformIcon';
import type { Client, Platform, FunnelStage } from '../types';

const funnelColors: Record<FunnelStage, string> = {
  lead: '#6b7280', evaluation: '#f59e0b', challenge: '#6366f1', funded: '#10b981'
};
const funnelLabels: Record<FunnelStage, string> = {
  lead: 'Лид', evaluation: 'Evaluation', challenge: 'Challenge', funded: 'Funded'
};

type SortField = 'name' | 'country' | 'joinedAt' | 'funnelStage' | 'platform';

export default function ClientsPage() {
  const { conversations, selectConversation } = useAppStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState<Platform | 'all'>('all');
  const [funnelFilter, setFunnelFilter] = useState<FunnelStage | 'all'>('all');
  const [sortField, setSortField] = useState<SortField>('joinedAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // All unique clients
  const allClients = conversations.map(c => c.client)
    .filter((c, i, arr) => arr.findIndex(x => x.id === c.id) === i);

  const filtered = allClients.filter(c => {
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.username.toLowerCase().includes(search.toLowerCase());
    const matchPlatform = platformFilter === 'all' || c.platform === platformFilter;
    const matchFunnel = funnelFilter === 'all' || c.funnelStage === funnelFilter;
    return matchSearch && matchPlatform && matchFunnel;
  });

  const sorted = [...filtered].sort((a, b) => {
    let cmp = 0;
    if (sortField === 'name') cmp = a.name.localeCompare(b.name);
    else if (sortField === 'country') cmp = a.country.localeCompare(b.country);
    else if (sortField === 'joinedAt') cmp = (a.joinedAt ?? '').localeCompare(b.joinedAt ?? '');
    else if (sortField === 'platform') cmp = a.platform.localeCompare(b.platform);
    return sortDir === 'asc' ? cmp : -cmp;
  });

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const handleGoToChat = (client: Client) => {
    const conv = conversations.find(c => c.client.id === client.id);
    if (conv) { selectConversation(conv.id); navigate('/'); }
  };

  const toggleSelect = (id: string) => {
    setSelected(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  const escapeCsv = (v: string) => {
    if (/[,"\n=+\-@]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
    return v;
  };

  const exportCSV = () => {
    const rows = [['Имя', 'Username', 'Платформа', 'Страна', 'Аккаунт', 'Этап', 'Зарегистрирован']];
    sorted.forEach(c => rows.push([c.name, c.username, c.platform, c.country, c.accountType ?? '', c.funnelStage ?? '', c.joinedAt]));
    const csv = rows.map(r => r.map(escapeCsv).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv,' + encodeURIComponent(csv);
    a.download = 'clients.csv';
    a.click();
  };

  const SortIcon = ({ field }: { field: SortField }) => (
    <span className="inline-flex flex-col ml-1">
      <ChevronUp size={8} className={sortField === field && sortDir === 'asc' ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'} />
      <ChevronDown size={8} className={sortField === field && sortDir === 'desc' ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'} />
    </span>
  );

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg-primary)]">
      <div className="max-w-6xl mx-auto p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[var(--text-primary)] text-xl font-bold">Клиенты</h1>
            <p className="text-[var(--text-muted)] text-sm">{allClients.length} клиентов всего</p>
          </div>
          <div className="flex items-center gap-2">
            {selected.size > 0 && (
              <span className="text-xs text-[var(--accent)] bg-[var(--accent)]/10 px-3 py-1.5 rounded-lg">
                Выбрано: {selected.size}
              </span>
            )}
            <button onClick={exportCSV} className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg text-[var(--text-secondary)] hover:bg-[var(--border)] transition-colors">
              <Download size={13} /> Экспорт CSV
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск клиентов..."
              className="w-full bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-primary)] text-xs pl-8 pr-3 py-2 rounded-lg outline-none focus:ring-1 focus:ring-[var(--accent)] placeholder:text-[var(--text-muted)]" />
          </div>
          {(['all', 'telegram', 'instagram', 'whatsapp'] as const).map(p => (
            <button key={p} onClick={() => setPlatformFilter(p)}
              className={`text-xs px-2.5 py-1.5 rounded-lg transition-colors ${platformFilter === p ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--bg-tertiary)]'}`}>
              {p === 'all' ? 'Все платформы' : p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
          {(['all', 'lead', 'evaluation', 'challenge', 'funded'] as const).map(f => (
            <button key={f} onClick={() => setFunnelFilter(f)}
              className={`text-xs px-2.5 py-1.5 rounded-lg transition-colors ${funnelFilter === f ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--bg-tertiary)]'}`}>
              {f === 'all' ? 'Все этапы' : funnelLabels[f]}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th className="px-4 py-3 text-left w-8">
                  <input type="checkbox" onChange={e => setSelected(e.target.checked ? new Set(sorted.map(c => c.id)) : new Set())}
                    className="rounded" />
                </th>
                {([
                  ['name', 'Клиент'], ['platform', 'Платформа'], ['country', 'Страна'],
                  ['joinedAt', 'Зарегистрирован'], ['funnelStage', 'Этап']
                ] as [SortField, string][]).map(([field, label]) => (
                  <th key={field} onClick={() => handleSort(field)}
                    className="px-4 py-3 text-left text-xs text-[var(--text-muted)] font-medium cursor-pointer hover:text-[var(--text-secondary)] transition-colors">
                    {label}<SortIcon field={field} />
                  </th>
                ))}
                <th className="px-4 py-3 text-left text-xs text-[var(--text-muted)] font-medium">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {sorted.map(client => (
                <tr key={client.id} className="hover:bg-[var(--bg-tertiary)] transition-colors group">
                  <td className="px-4 py-2.5">
                    <input type="checkbox" checked={selected.has(client.id)} onChange={() => toggleSelect(client.id)} className="rounded" />
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-xs font-bold text-[var(--text-secondary)] flex-shrink-0">
                        {client.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-[var(--text-primary)] font-medium">{client.name}</span>
                          {client.isVip && <Star size={10} className="text-yellow-400" />}
                          {client.isBlacklisted && <Ban size={10} className="text-red-400" />}
                        </div>
                        <p className="text-[10px] text-[var(--text-muted)]">{client.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1">
                      <PlatformIcon platform={client.platform} size={14} />
                      <span className="text-xs text-[var(--text-secondary)] capitalize">{client.platform}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-[var(--text-secondary)]">{client.country}</td>
                  <td className="px-4 py-2.5 text-xs text-[var(--text-muted)]">
                    {new Date(client.joinedAt).toLocaleDateString('ru-RU')}
                  </td>
                  <td className="px-4 py-2.5">
                    {client.funnelStage && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                        style={{ color: funnelColors[client.funnelStage], backgroundColor: funnelColors[client.funnelStage] + '20' }}>
                        {funnelLabels[client.funnelStage]}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <button onClick={() => handleGoToChat(client)}
                      className="text-[10px] px-2.5 py-1 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)]/20 transition-colors opacity-0 group-hover:opacity-100">
                      Открыть чат →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {sorted.length === 0 && (
            <div className="py-12 text-center text-[var(--text-muted)] text-sm">Клиентов не найдено</div>
          )}
        </div>
      </div>
    </div>
  );
}
