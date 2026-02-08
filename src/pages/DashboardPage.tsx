import { useNavigate } from 'react-router-dom';
import { MessageSquare, Clock, CheckCircle, Users, AlertTriangle, TrendingUp } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { mockAgents, mockActivity, analyticsData } from '../data/mockData';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import PlatformIcon from '../components/PlatformIcon';

function Stat({ icon, label, value, sub, color }: { icon: React.ReactNode; label: string; value: string | number; sub?: string; color: string }) {
  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3">
      <div className="p-2 rounded-lg" style={{ backgroundColor: color + '20', color }}>
        {icon}
      </div>
      <div>
        <p className="text-[var(--text-muted)] text-xs mb-0.5">{label}</p>
        <p className="text-[var(--text-primary)] text-2xl font-bold">{value}</p>
        {sub && <p className="text-[var(--text-muted)] text-xs mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

const activityIcons: Record<string, React.ReactNode> = {
  message: <MessageSquare size={12} />,
  closed: <CheckCircle size={12} />,
  assignment: <Users size={12} />,
  status_change: <TrendingUp size={12} />,
};

export default function DashboardPage() {
  const { conversations, selectConversation } = useAppStore();
  const navigate = useNavigate();

  // const todayConvs = conversations.filter(c => c.createdAt.toDateString() === new Date().toDateString());
  const newCount = conversations.filter(c => c.status === 'new').length;
  const activeCount = conversations.filter(c => c.status === 'active').length;
  const closedToday = conversations.filter(c => c.status === 'closed' && c.closedAt?.toDateString() === new Date().toDateString()).length;
  // const unassigned = conversations.filter(c => !c.assignedAgentId && c.status !== 'closed').length;
  const unanswered30 = conversations.filter(c => {
    if (c.status === 'closed') return false;
    const last = c.messages[c.messages.length - 1];
    return last?.sender === 'client' && Date.now() - last.timestamp.getTime() > 30 * 60 * 1000;
  });

  // const onlineAgents = mockAgents.filter(a => a.isOnline);

  const platformStatus = [
    { name: 'Telegram', ok: true, icon: 'telegram' as const },
    { name: 'Instagram', ok: true, icon: 'instagram' as const },
    { name: 'WhatsApp', ok: false, icon: 'whatsapp' as const },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg-primary)]">
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[var(--text-primary)] text-xl font-bold">Дашборд</h1>
            <p className="text-[var(--text-muted)] text-sm">{new Date().toLocaleDateString('ru-RU', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <div className="flex items-center gap-3">
            {platformStatus.map(p => (
              <div key={p.name} className="flex items-center gap-1.5 text-xs">
                <PlatformIcon platform={p.icon} size={14} />
                <span className={p.ok ? 'text-green-400' : 'text-red-400'}>{p.ok ? '✓' : '✗'}</span>
                <span className="text-[var(--text-muted)] hidden lg:block">{p.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Stat icon={<MessageSquare size={18} />} label="Новые обращения" value={newCount} sub="сегодня" color="#f59e0b" />
          <Stat icon={<TrendingUp size={18} />} label="Активных" value={activeCount} sub="в работе" color="#6366f1" />
          <Stat icon={<CheckCircle size={18} />} label="Закрыто сегодня" value={closedToday} sub="диалогов" color="#10b981" />
          <Stat icon={<Clock size={18} />} label="Среднее время ответа" value="6м" sub="за сегодня" color="#3b82f6" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart */}
          <div className="lg:col-span-2 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4">
            <h3 className="text-[var(--text-primary)] font-semibold text-sm mb-4">Обращения по часам (сегодня)</h3>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={analyticsData.byHour.slice(6, 22)} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="hour" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: 'var(--text-secondary)' }}
                  itemStyle={{ color: 'var(--accent)' }}
                />
                <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                  {analyticsData.byHour.slice(6, 22).map((_, i) => {
                    const hour = i + 6;
                    return <Cell key={hour} fill={hour === new Date().getHours() ? 'var(--accent)' : 'var(--bg-tertiary)'} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Online agents */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4">
            <h3 className="text-[var(--text-primary)] font-semibold text-sm mb-3">Онлайн сейчас</h3>
            <div className="space-y-2">
              {mockAgents.map(agent => {
                const agentConvs = conversations.filter(c => c.assignedAgentId === agent.id && c.status === 'active').length;
                return (
                  <div key={agent.id} className="flex items-center gap-2.5">
                    <div className="relative">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                        style={{ background: `linear-gradient(135deg, ${agent.color}, ${agent.color}99)` }}>
                        {agent.initials}
                      </div>
                      <div className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border-2 border-[var(--bg-card)] ${agent.isOnline ? 'bg-green-400' : 'bg-gray-600'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[var(--text-primary)] font-medium truncate">{agent.name}</p>
                      <p className="text-[10px] text-[var(--text-muted)]">{agent.shiftStart}–{agent.shiftEnd} · {agentConvs} диал.</p>
                    </div>
                    <div className={`w-1.5 h-1.5 rounded-full ${agent.isOnline ? 'bg-green-400' : 'bg-gray-600'}`} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Unanswered > 30 min */}
          {unanswered30.length > 0 && (
            <div className="bg-red-900/10 border border-red-800/40 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={16} className="text-red-400" />
                <h3 className="text-red-400 font-semibold text-sm">Без ответа 30+ минут ({unanswered30.length})</h3>
              </div>
              <div className="space-y-2">
                {unanswered30.slice(0, 4).map(c => (
                  <button key={c.id} onClick={() => { selectConversation(c.id); navigate('/'); }}
                    className="w-full flex items-center gap-2 text-left hover:bg-red-900/20 px-2 py-1.5 rounded-lg transition-colors">
                    <div className="w-7 h-7 rounded-full bg-red-900/40 flex items-center justify-center text-xs font-bold text-red-300 flex-shrink-0">
                      {c.client.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[var(--text-primary)]">{c.client.name}</p>
                      <p className="text-[10px] text-red-400">
                        {c.messages.length > 0 && formatDistanceToNow(c.messages[c.messages.length - 1].timestamp, { locale: ru, addSuffix: true })}
                      </p>
                    </div>
                    <PlatformIcon platform={c.client.platform} size={14} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Activity feed */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4">
            <h3 className="text-[var(--text-primary)] font-semibold text-sm mb-3">Последние события</h3>
            <div className="space-y-2">
              {mockActivity.slice(0, 6).map(act => {
                const agent = act.agentId ? mockAgents.find(a => a.id === act.agentId) : null;
                return (
                  <div key={act.id} className="flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center flex-shrink-0 text-[var(--text-muted)]">
                      {activityIcons[act.type]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[var(--text-secondary)] truncate">{act.description}</p>
                      <p className="text-[10px] text-[var(--text-muted)]">
                        {act.clientName} {agent && `· ${agent.name}`} · {formatDistanceToNow(act.timestamp, { locale: ru, addSuffix: true })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Top clients */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4">
          <h3 className="text-[var(--text-primary)] font-semibold text-sm mb-3">Топ-5 активных клиентов сегодня</h3>
          <div className="space-y-2">
            {conversations.slice(0, 5).map((c, i) => (
              <button key={c.id} onClick={() => { selectConversation(c.id); navigate('/'); }}
                className="w-full flex items-center gap-3 hover:bg-[var(--bg-tertiary)] px-2 py-1.5 rounded-lg transition-colors text-left">
                <span className="text-[var(--text-muted)] text-xs w-4 text-center">{i + 1}</span>
                <div className="w-7 h-7 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-xs font-bold text-[var(--text-secondary)] flex-shrink-0">
                  {c.client.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs text-[var(--text-primary)]">{c.client.name}</span>
                  <span className="text-[10px] text-[var(--text-muted)] ml-2">{c.client.country}</span>
                </div>
                <PlatformIcon platform={c.client.platform} size={14} />
                <span className="text-[10px] text-[var(--text-muted)]">{c.messages.length} сообщ.</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
