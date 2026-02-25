import { useState } from 'react';
import { User, Clock, Tag, BarChart2, X, ChevronDown, ChevronRight, Copy, CheckCircle, Shield } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { mockAgents } from '../../data/mockData';
import PlatformIcon from '../PlatformIcon';
import { format } from 'date-fns';

import { toastSuccess, toastInfo } from '../ui/Toast';


const platformNames: Record<string, string> = { telegram: 'Telegram', instagram: 'Instagram', whatsapp: 'WhatsApp' };
const funnelStages: Record<string, { label: string; color: string; step: number }> = {
  lead: { label: 'Лид', color: '#6b7280', step: 1 },
  evaluation: { label: 'Evaluation', color: '#f59e0b', step: 2 },
  challenge: { label: 'Challenge', color: '#6366f1', step: 3 },
  funded: { label: 'Funded', color: '#10b981', step: 4 },
};

function Section({ title, icon, children, defaultOpen = true }: { title: string; icon: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[var(--border)]">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-[var(--bg-tertiary)] transition-colors">
        <div className="flex items-center gap-1.5 text-[var(--text-muted)] text-xs uppercase tracking-wide font-medium">
          {icon} {title}
        </div>
        {open ? <ChevronDown size={13} className="text-[var(--text-muted)]" /> : <ChevronRight size={13} className="text-[var(--text-muted)]" />}
      </button>
      {open && <div className="px-4 pb-3">{children}</div>}
    </div>
  );
}

function CopyField({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
      toastSuccess('Скопировано', value);
    }).catch(() => { toastSuccess('Ошибка копирования', 'Попробуйте вручную'); });
  };
  return (
    <div className="flex items-center justify-between group py-0.5">
      <span className="text-xs text-[var(--text-muted)]">{label}</span>
      <div className="flex items-center gap-1">
        <span className={`text-xs text-[var(--text-secondary)] ${mono ? 'font-mono text-[10px]' : ''}`}>{value}</span>
        <button onClick={copy} className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 text-[var(--text-muted)] hover:text-[var(--accent)]">
          {copied ? <CheckCircle size={11} className="text-green-400" /> : <Copy size={11} />}
        </button>
      </div>
    </div>
  );
}

export default function ClientPanel() {
  const { conversations, selectedId, addTag, removeTag, tagConfigs } = useAppStore();
  const conv = conversations.find(c => c.id === selectedId);

  if (!conv) return null;

  const { client } = conv;
  const assignedAgent = conv.assignedAgentId ? mockAgents.find(a => a.id === conv.assignedAgentId) : null;
  const funnel = client.funnelStage ? funnelStages[client.funnelStage] : null;

  const handleAddTag = () => {
    const raw = prompt('Название тега (макс. 20 символов):')?.trim().toLowerCase();
    if (!raw) return;
    const tag = raw.replace(/[^a-zа-яё0-9_-]/g, '').slice(0, 20);
    if (!tag) { toastInfo('Тег не создан', 'Допустимы только буквы, цифры, _ и -'); return; }
    addTag(conv.id, tag);
  };

  // Previous dialogs by same client
  const prevDialogs = conversations.filter(c => c.client.id === client.id && c.id !== conv.id);

  return (
    <div className="w-64 flex-shrink-0 bg-[var(--bg-secondary)] border-l border-[var(--border)] flex flex-col overflow-y-auto animate-slide-in-right">
      {/* Client header */}
      <div className="p-4 border-b border-[var(--border)] text-center flex-shrink-0">
        <div className="relative inline-block mb-2">
          <div className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold text-white mx-auto"
            style={{ background: `linear-gradient(135deg, #6366f1, #8b5cf6)` }}>
            {client.name.charAt(0)}
          </div>
          <div className="absolute -bottom-0.5 -right-0.5"><PlatformIcon platform={client.platform} size={16} /></div>
          {client.isVip && <div className="absolute -top-1 -right-1 text-base">⭐</div>}
        </div>
        <h2 className="text-[var(--text-primary)] font-semibold text-sm">{client.name}</h2>
        <p className="text-[var(--text-muted)] text-xs">{client.username}</p>
        {client.accountType && (
          <span className="inline-block mt-1.5 text-[10px] px-2 py-0.5 bg-[var(--accent)]/20 text-[var(--accent)] rounded-full">
            {client.accountType}
          </span>
        )}

        {/* Funnel stage */}
        {funnel && (
          <div className="mt-2">
            <div className="flex items-center justify-between mb-1">
              {[1, 2, 3, 4].map(step => (
                <div key={step} className={`flex-1 h-1 rounded-full mx-0.5 transition-colors ${step <= funnel.step ? '' : 'bg-[var(--bg-tertiary)]'}`}
                  style={{ backgroundColor: step <= funnel.step ? funnel.color : undefined }} />
              ))}
            </div>
            <p className="text-[10px]" style={{ color: funnel.color }}>{funnel.label}</p>
          </div>
        )}
      </div>

      {/* Info */}
      <Section title="Информация" icon={<User size={11} />}>
        <div className="space-y-0.5">
          <CopyField label="Платформа" value={platformNames[client.platform]} />
          <CopyField label="ID" value={client.platformId} mono />
          <CopyField label="Страна" value={client.country} />
          <CopyField label="Клиент с" value={new Date(client.joinedAt).toLocaleDateString('ru-RU')} />
          {client.language && <CopyField label="Язык" value={client.language} />}
        </div>
      </Section>

      {/* Dialog info */}
      <Section title="Диалог" icon={<Clock size={11} />}>
        <div className="space-y-0.5">
          <div className="flex justify-between py-0.5">
            <span className="text-xs text-[var(--text-muted)]">Создан</span>
            <span className="text-xs text-[var(--text-secondary)]">{format(conv.createdAt, 'dd.MM HH:mm')}</span>
          </div>
          {conv.takenAt && (
            <div className="flex justify-between py-0.5">
              <span className="text-xs text-[var(--text-muted)]">Взят в работу</span>
              <span className="text-xs text-[var(--text-secondary)]">{format(conv.takenAt, 'dd.MM HH:mm')}</span>
            </div>
          )}
          <div className="flex justify-between py-0.5">
            <span className="text-xs text-[var(--text-muted)]">Сообщений</span>
            <span className="text-xs text-[var(--text-secondary)]">{conv.messages.filter(m => !m.isInternal).length}</span>
          </div>
          {assignedAgent && (
            <div className="flex items-center justify-between py-0.5">
              <span className="text-xs text-[var(--text-muted)]">Агент</span>
              <span className="text-xs font-medium" style={{ color: assignedAgent.color }}>{assignedAgent.name}</span>
            </div>
          )}
        </div>

        {/* Timeline */}
        {conv.statusHistory && conv.statusHistory.length > 0 && (
          <div className="mt-2 space-y-1">
            <p className="text-[10px] text-[var(--text-muted)] mb-1">История статусов</p>
            {conv.statusHistory.slice(-4).map((s, i) => {
              const ag = s.agentId ? mockAgents.find(a => a.id === s.agentId) : null;
              return (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] text-[var(--text-secondary)]">
                      {s.status === 'new' ? 'Создан' : s.status === 'active' ? 'Взят в работу' : 'Закрыт'}
                    </span>
                    {ag && <span className="text-[10px] text-[var(--text-muted)]"> · {ag.initials}</span>}
                  </div>
                  <span className="text-[9px] text-[var(--text-muted)]">{format(s.timestamp, 'HH:mm')}</span>
                </div>
              );
            })}
          </div>
        )}
      </Section>

      {/* Tags */}
      <Section title="Теги" icon={<Tag size={11} />}>
        <div className="flex flex-wrap gap-1">
          {conv.tags.map(tag => {
            const cfg = tagConfigs.find(t => t.name === tag);
            return (
              <span key={tag} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full"
                style={{ color: cfg?.color ?? '#6b7280', backgroundColor: (cfg?.color ?? '#6b7280') + '20' }}>
                #{tag}
                <button onClick={() => removeTag(conv.id, tag)} className="hover:opacity-60 transition-opacity"><X size={9} /></button>
              </span>
            );
          })}
          <button onClick={handleAddTag}
            className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors border border-[var(--border)]">
            + добавить
          </button>
        </div>
        {/* Popular tags quick add */}
        <div className="mt-2 flex flex-wrap gap-1">
          {tagConfigs.filter(t => !conv.tags.includes(t.name)).slice(0, 5).map(t => (
            <button key={t.id} onClick={() => addTag(conv.id, t.name)}
              className="text-[10px] px-1.5 py-0.5 rounded border border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors">
              +{t.name}
            </button>
          ))}
        </div>
      </Section>

      {/* Previous dialogs */}
      {prevDialogs.length > 0 && (
        <Section title="История" icon={<BarChart2 size={11} />} defaultOpen={false}>
          <div className="space-y-1.5">
            {prevDialogs.slice(0, 3).map(d => (
              <button key={d.id} onClick={() => useAppStore.getState().selectConversation(d.id)}
                className="w-full text-left px-2 py-1.5 rounded-lg bg-[var(--bg-tertiary)] hover:bg-[var(--border)] transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-[var(--text-secondary)]">{format(d.createdAt, 'dd.MM.yy')}</span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${d.status === 'closed' ? 'bg-gray-800 text-gray-500' : 'bg-green-900/40 text-green-400'}`}>
                    {d.status === 'closed' ? 'Закрыт' : 'Активен'}
                  </span>
                </div>
                <p className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">{d.messages[d.messages.length - 1]?.content}</p>
              </button>
            ))}
          </div>
        </Section>
      )}

      {/* Internal notes */}
      {conv.internalNotes && conv.internalNotes.length > 0 && (
        <Section title="Заметки агентов" icon={<Shield size={11} />} defaultOpen={false}>
          <div className="space-y-2">
            {conv.internalNotes.map(note => {
              const ag = mockAgents.find(a => a.id === note.agentId);
              return (
                <div key={note.id} className="bg-yellow-900/10 border border-yellow-800/30 rounded-lg px-2 py-1.5">
                  <p className="text-[10px] text-yellow-400 mb-0.5">{ag?.name} · {format(note.createdAt, 'dd.MM HH:mm')}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{note.content}</p>
                </div>
              );
            })}
          </div>
        </Section>
      )}
    </div>
  );
}
