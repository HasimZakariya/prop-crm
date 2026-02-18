import { Mail, Clock, Star, MessageSquare, BarChart2 } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { mockAgents } from '../data/mockData';

const roleLabel: Record<string, string> = {
  admin: 'Администратор',
  supervisor: 'Супервизор',
  agent: 'Агент',
};

export default function TeamPage() {
  const { conversations } = useAppStore();
  const onlineCount = mockAgents.filter(a => a.isOnline).length;

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg-primary)]">
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-[var(--text-primary)] text-xl font-bold">Команда</h1>
          <p className="text-[var(--text-muted)] text-sm">
            Онлайн: {onlineCount} из {mockAgents.length}
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {mockAgents.map(agent => {
            const activeConvs = conversations.filter(
              c => c.assignedAgentId === agent.id && c.status === 'active'
            ).length;
            const maxLoad = 10;
            const loadPct = Math.min((activeConvs / maxLoad) * 100, 100);

            return (
              <div
                key={agent.id}
                className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5 space-y-4"
              >
                {/* Top row: avatar + name + badge */}
                <div className="flex items-start gap-3">
                  <div className="relative flex-shrink-0">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold text-white"
                      style={{ background: `linear-gradient(135deg, ${agent.color}, ${agent.color}99)` }}
                    >
                      {agent.initials}
                    </div>
                    {agent.isOnline && (
                      <div className="online-pulse absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-400 border-2 border-[var(--bg-card)]" />
                    )}
                    {!agent.isOnline && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-gray-600 border-2 border-[var(--bg-card)]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-[var(--text-primary)] font-semibold text-sm truncate">{agent.name}</p>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${
                          agent.isOnline
                            ? 'bg-green-400/10 text-green-400'
                            : 'bg-gray-600/20 text-gray-400'
                        }`}
                      >
                        {agent.isOnline ? 'Онлайн' : 'Оффлайн'}
                      </span>
                    </div>
                    <p className="text-[var(--text-muted)] text-xs">{roleLabel[agent.role] ?? agent.role}</p>
                    <div className="flex items-center gap-1 mt-0.5 text-[var(--text-muted)] text-xs">
                      <Mail size={10} />
                      <span className="truncate">{agent.email}</span>
                    </div>
                  </div>
                </div>

                {/* Shift */}
                <div className="flex items-center gap-1.5 text-[var(--text-secondary)] text-xs">
                  <Clock size={12} />
                  <span>Смена: {agent.shiftStart}–{agent.shiftEnd}</span>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-[var(--bg-tertiary)] rounded-lg p-2 text-center">
                    <div className="flex items-center justify-center gap-1 text-yellow-400">
                      <Star size={11} />
                      <span className="text-[var(--text-primary)] text-sm font-bold">{agent.csatScore ?? '—'}</span>
                    </div>
                    <p className="text-[var(--text-muted)] text-[10px] mt-0.5">CSAT</p>
                  </div>
                  <div className="bg-[var(--bg-tertiary)] rounded-lg p-2 text-center">
                    <div className="flex items-center justify-center gap-1 text-green-400">
                      <MessageSquare size={11} />
                      <span className="text-[var(--text-primary)] text-sm font-bold">{agent.totalClosed ?? '—'}</span>
                    </div>
                    <p className="text-[var(--text-muted)] text-[10px] mt-0.5">Закрыто</p>
                  </div>
                  <div className="bg-[var(--bg-tertiary)] rounded-lg p-2 text-center">
                    <div className="flex items-center justify-center gap-1 text-blue-400">
                      <Clock size={11} />
                      <span className="text-[var(--text-primary)] text-sm font-bold">{agent.avgResponseTime ?? '—'}</span>
                    </div>
                    <p className="text-[var(--text-muted)] text-[10px] mt-0.5">мин/ответ</p>
                  </div>
                </div>

                {/* Load bar */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1 text-[var(--text-muted)] text-xs">
                      <BarChart2 size={11} />
                      <span>Нагрузка</span>
                    </div>
                    <span className="text-[var(--text-muted)] text-xs">{activeConvs} активных</span>
                  </div>
                  <div className="h-1.5 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${loadPct}%`,
                        backgroundColor: loadPct > 80 ? '#ef4444' : loadPct > 50 ? '#f59e0b' : '#10b981',
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
