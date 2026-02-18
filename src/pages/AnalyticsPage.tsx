import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts';
import { analyticsData, mockAgents } from '../data/mockData';

type Period = '7d' | '30d' | '90d';

// const COLORS = ['#229ED9', '#E1306C', '#25D366'];

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<Period>('7d');

  const totalIncoming = analyticsData.byDay.reduce((s, d) => s + d.incoming, 0);
  const totalClosed = analyticsData.byDay.reduce((s, d) => s + d.closed, 0);
  const avgResponse = Math.round(analyticsData.byDay.reduce((s, d) => s + d.avgResponse, 0) / analyticsData.byDay.length);
  const closureRate = Math.round(totalClosed / totalIncoming * 100);

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg-primary)]">
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[var(--text-primary)] text-xl font-bold">Аналитика</h1>
            <p className="text-[var(--text-muted)] text-sm">Статистика и метрики поддержки</p>
          </div>
          <div className="flex gap-1 bg-[var(--bg-tertiary)] rounded-lg p-1">
            {(['7d', '30d', '90d'] as Period[]).map(p => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`text-xs px-3 py-1.5 rounded-md transition-colors ${period === p ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}>
                {p === '7d' ? '7 дней' : p === '30d' ? '30 дней' : '90 дней'}
              </button>
            ))}
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Входящих', value: totalIncoming, sub: 'за период', color: '#6366f1' },
            { label: 'Закрыто', value: totalClosed, sub: `${closureRate}% от входящих`, color: '#10b981' },
            { label: 'Среднее время ответа', value: `${avgResponse}м`, sub: 'первого ответа', color: '#f59e0b' },
            { label: 'CSAT средний', value: '4.7★', sub: 'оценка клиентов', color: '#ec4899' },
          ].map(kpi => (
            <div key={kpi.label} className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4">
              <p className="text-[var(--text-muted)] text-xs mb-1">{kpi.label}</p>
              <p className="text-2xl font-bold" style={{ color: kpi.color }}>{kpi.value}</p>
              <p className="text-[var(--text-muted)] text-xs mt-0.5">{kpi.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Line chart - by day */}
          <div className="lg:col-span-2 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4">
            <h3 className="text-[var(--text-primary)] font-semibold text-sm mb-4">Обращения по дням</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={analyticsData.byDay} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11, color: 'var(--text-secondary)' }} />
                <Line type="monotone" dataKey="incoming" name="Входящие" stroke="#6366f1" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="closed" name="Закрыто" stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Platform pie */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4">
            <h3 className="text-[var(--text-primary)] font-semibold text-sm mb-4">По платформам</h3>
            <ResponsiveContainer width="100%" height={140}>
              <PieChart>
                <Pie data={analyticsData.byPlatform} dataKey="value" cx="50%" cy="50%" outerRadius={60} innerRadius={35}>
                  {analyticsData.byPlatform.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 mt-2">
              {analyticsData.byPlatform.map(p => (
                <div key={p.platform} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
                  <span className="text-xs text-[var(--text-secondary)] flex-1">{p.platform}</span>
                  <span className="text-xs font-medium" style={{ color: p.color }}>{p.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Agent load */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4">
            <h3 className="text-[var(--text-primary)] font-semibold text-sm mb-4">Нагрузка по агентам</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={analyticsData.byAgent} layout="vertical" margin={{ top: 0, right: 0, bottom: 0, left: 60 }}>
                <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} width={60} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="closed" name="Закрыто" radius={[0, 4, 4, 0]}>
                  {analyticsData.byAgent.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Top tags */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4">
            <h3 className="text-[var(--text-primary)] font-semibold text-sm mb-4">Топ тегов</h3>
            <div className="space-y-2.5">
              {analyticsData.topTags.map((t, i) => (
                <div key={t.tag}>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-[var(--text-secondary)]">#{t.tag}</span>
                    <span className="text-xs text-[var(--text-muted)]">{t.count}</span>
                  </div>
                  <div className="h-1.5 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-[var(--accent)] transition-all"
                      style={{ width: `${(t.count / analyticsData.topTags[0].count) * 100}%`, opacity: 1 - i * 0.15 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Hourly heatmap */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4">
            <h3 className="text-[var(--text-primary)] font-semibold text-sm mb-4">Активность по часам</h3>
            <div className="flex flex-wrap gap-1">
              {analyticsData.byHour.map(h => (
                <div key={h.hour} className="flex flex-col items-center gap-0.5">
                  <div className="w-6 h-6 rounded flex items-center justify-center text-[8px] font-bold text-white"
                    style={{ backgroundColor: `rgba(99, 102, 241, ${Math.min(1, h.count / 8)})` }}>
                    {h.count || ''}
                  </div>
                  <span className="text-[8px] text-[var(--text-muted)]">{h.hour.split(':')[0]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Geography */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4">
            <h3 className="text-[var(--text-primary)] font-semibold text-sm mb-4">География клиентов</h3>
            <div className="space-y-2">
              {analyticsData.countries.map((c, i) => (
                <div key={c.country} className="flex items-center gap-2.5">
                  <span className="text-base">{c.flag}</span>
                  <div className="flex-1">
                    <div className="flex justify-between mb-0.5">
                      <span className="text-xs text-[var(--text-secondary)]">{c.country}</span>
                      <span className="text-xs text-[var(--text-muted)]">{c.count}</span>
                    </div>
                    <div className="h-1 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                      <div className="h-full rounded-full"
                        style={{ width: `${(c.count / (analyticsData.countries[0]?.count || 1)) * 100}%`, backgroundColor: ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'][i] }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Agent stats table */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4">
          <h3 className="text-[var(--text-primary)] font-semibold text-sm mb-4">Сводная таблица агентов</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  {['Агент', 'Роль', 'Закрыто', 'Ср. время', 'CSAT', 'Статус'].map(h => (
                    <th key={h} className="text-left text-xs text-[var(--text-muted)] font-medium pb-2 pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {mockAgents.map(agent => (
                  <tr key={agent.id} className="hover:bg-[var(--bg-tertiary)] transition-colors">
                    <td className="py-2 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                          style={{ background: `linear-gradient(135deg, ${agent.color}, ${agent.color}99)` }}>
                          {agent.initials}
                        </div>
                        <span className="text-xs text-[var(--text-primary)]">{agent.name}</span>
                      </div>
                    </td>
                    <td className="py-2 pr-4 text-xs text-[var(--text-muted)]">{agent.role}</td>
                    <td className="py-2 pr-4 text-xs text-[var(--text-primary)] font-medium">{agent.totalClosed}</td>
                    <td className="py-2 pr-4 text-xs text-[var(--text-secondary)]">{agent.avgResponseTime}м</td>
                    <td className="py-2 pr-4 text-xs text-yellow-400">★ {agent.csatScore}</td>
                    <td className="py-2">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${agent.isOnline ? 'bg-green-900/40 text-green-400' : 'bg-gray-800 text-gray-500'}`}>
                        {agent.isOnline ? 'Онлайн' : 'Оффлайн'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
