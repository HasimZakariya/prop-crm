import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageSquare, Globe, Calendar, Tag, StickyNote, Crown, Edit3 } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import PlatformIcon from '../components/PlatformIcon';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import type { ConversationStatus } from '../types';

const statusLabel: Record<ConversationStatus, string> = {
  new: 'Новый',
  active: 'Активный',
  closed: 'Закрыт',
};

const statusColor: Record<ConversationStatus, string> = {
  new: 'bg-yellow-400/10 text-yellow-400',
  active: 'bg-green-400/10 text-green-400',
  closed: 'bg-gray-600/20 text-gray-400',
};

const funnelLabel: Record<string, string> = {
  lead: 'Лид',
  evaluation: 'Evaluation',
  challenge: 'Challenge',
  funded: 'Funded',
};

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { conversations, selectConversation } = useAppStore();

  const clientConvs = conversations.filter(c => c.client.id === id);
  const client = clientConvs[0]?.client ?? conversations.find(c => c.client.id === id)?.client;

  if (!client) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 bg-[var(--bg-primary)]">
        <p className="text-[var(--text-primary)] font-semibold">Клиент не найден</p>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] text-[var(--text-secondary)] text-sm hover:bg-[var(--bg-tertiary)] transition-colors"
        >
          <ArrowLeft size={14} />
          Назад
        </button>
      </div>
    );
  }

  // Unique tags across all conversations
  const allTags = [...new Set(clientConvs.flatMap(c => c.tags))];

  const lastConv = clientConvs.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())[0];

  const handleOpenChat = () => {
    if (lastConv) {
      selectConversation(lastConv.id);
      navigate('/');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg-primary)]">
      <div className="max-w-3xl mx-auto p-6 space-y-6">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-[var(--text-muted)] text-sm hover:text-[var(--text-secondary)] transition-colors"
        >
          <ArrowLeft size={14} />
          Назад
        </button>

        {/* Header card */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-lg font-bold text-[var(--text-secondary)] flex-shrink-0">
                {client.name.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-[var(--text-primary)] text-lg font-bold">{client.name}</h1>
                  {client.isVip && (
                    <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-yellow-400/10 text-yellow-400 font-medium">
                      <Crown size={10} />
                      VIP
                    </span>
                  )}
                </div>
                <p className="text-[var(--text-muted)] text-sm">{client.username}</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <PlatformIcon platform={client.platform} size={14} />
                  <span className="text-[var(--text-secondary)] text-xs capitalize">{client.platform}</span>
                </div>
              </div>
            </div>
            {lastConv && (
              <button
                onClick={handleOpenChat}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors flex-shrink-0"
              >
                <MessageSquare size={14} />
                Открыть чат
              </button>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5">
          <h2 className="text-[var(--text-primary)] font-semibold text-sm mb-4 flex items-center gap-2">
            <Globe size={14} />
            Информация
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Platform ID', value: client.platformId },
              { label: 'Страна', value: client.country },
              { label: 'Язык', value: client.language ?? '—' },
              { label: 'Дата регистрации', value: client.joinedAt },
              { label: 'Тип аккаунта', value: client.accountType ?? '—' },
              { label: 'Стадия воронки', value: client.funnelStage ? funnelLabel[client.funnelStage] ?? client.funnelStage : '—' },
            ].map(item => (
              <div key={item.label}>
                <p className="text-[var(--text-muted)] text-xs mb-0.5">{item.label}</p>
                <p className="text-[var(--text-primary)] text-sm">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Conversation history */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5">
          <h2 className="text-[var(--text-primary)] font-semibold text-sm mb-4 flex items-center gap-2">
            <MessageSquare size={14} />
            История диалогов ({clientConvs.length})
          </h2>
          {clientConvs.length === 0 ? (
            <p className="text-[var(--text-muted)] text-sm">Нет диалогов</p>
          ) : (
            <div className="space-y-2">
              {clientConvs
                .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
                .map(conv => (
                  <button
                    key={conv.id}
                    onClick={() => { selectConversation(conv.id); navigate('/'); }}
                    className="w-full flex items-center gap-3 text-left hover:bg-[var(--bg-tertiary)] px-3 py-2.5 rounded-lg transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[conv.status]}`}>
                          {statusLabel[conv.status]}
                        </span>
                        <span className="text-[var(--text-muted)] text-xs">
                          {formatDistanceToNow(conv.updatedAt, { locale: ru, addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-[var(--text-secondary)] text-xs mt-1 truncate">
                        {conv.messages[conv.messages.length - 1]?.content ?? 'Нет сообщений'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-[var(--text-muted)] text-xs flex-shrink-0">
                      <Calendar size={11} />
                      {conv.messages.length} сообщ.
                    </div>
                  </button>
                ))}
            </div>
          )}
        </div>

        {/* Tags */}
        {allTags.length > 0 && (
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5">
            <h2 className="text-[var(--text-primary)] font-semibold text-sm mb-3 flex items-center gap-2">
              <Tag size={14} />
              Теги
            </h2>
            <div className="flex flex-wrap gap-2">
              {allTags.map(tag => (
                <span
                  key={tag}
                  className="text-xs px-2.5 py-1 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[var(--text-primary)] font-semibold text-sm flex items-center gap-2">
              <StickyNote size={14} />
              Заметки
            </h2>
            <button className="flex items-center gap-1 text-[var(--text-muted)] text-xs hover:text-[var(--text-secondary)] transition-colors">
              <Edit3 size={12} />
              Редактировать
            </button>
          </div>
          {client.notes ? (
            <p className="text-[var(--text-secondary)] text-sm leading-relaxed">{client.notes}</p>
          ) : (
            <p className="text-[var(--text-muted)] text-sm italic">Нет заметок</p>
          )}
        </div>
      </div>
    </div>
  );
}
