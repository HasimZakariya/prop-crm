import { useState } from 'react';
import { Bell, BellOff, Check, MessageSquare, AlertTriangle, UserCheck } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import type { Notification } from '../../types';

const icons: Record<Notification['type'], React.ReactNode> = {
  new_message: <MessageSquare size={14} className="text-blue-400" />,
  assigned: <UserCheck size={14} className="text-green-400" />,
  status_change: <Check size={14} className="text-indigo-400" />,
  sla_warning: <AlertTriangle size={14} className="text-yellow-400" />,
  mention: <Bell size={14} className="text-purple-400" />,
};

export default function NotificationsCenter() {
  const {
    notifications, markNotificationRead, markAllNotificationsRead,
    setNotificationsOpen, dndMode, toggleDnd, selectConversation,
    clearAllNotifications,
  } = useAppStore();
  const navigate = useNavigate();
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const filtered = typeFilter === 'all' ? notifications : notifications.filter(n => n.type === typeFilter);

  const handleClick = (n: Notification) => {
    markNotificationRead(n.id);
    if (n.conversationId) {
      navigate('/');
      selectConversation(n.conversationId);
    }
    setNotificationsOpen(false);
  };

  const unread = notifications.filter(n => !n.read).length;

  return (
    <div className="absolute right-0 top-full mt-2 w-80 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-2xl z-50 animate-fade-in-scale overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <h3 className="text-[var(--text-primary)] text-sm font-semibold">Уведомления</h3>
          {unread > 0 && <span className="bg-[var(--accent)] text-white text-xs px-1.5 py-0.5 rounded-full">{unread}</span>}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={toggleDnd} data-tooltip={dndMode ? 'Включить уведомления' : 'Режим DND'}
            className={`p-1 rounded transition-colors ${dndMode ? 'text-yellow-400' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}>
            {dndMode ? <BellOff size={14} /> : <Bell size={14} />}
          </button>
          {unread > 0 && (
            <button onClick={markAllNotificationsRead}
              className="text-xs text-[var(--accent)] hover:underline px-1">
              Все прочитано
            </button>
          )}
          <button onClick={clearAllNotifications} className="text-xs text-red-400 hover:underline px-1">Очистить</button>
        </div>
      </div>

      <select
        value={typeFilter}
        onChange={e => setTypeFilter(e.target.value)}
        className="w-full px-3 py-1.5 text-xs bg-[var(--bg-tertiary)] border border-[var(--border)] text-[var(--text-secondary)] rounded-lg outline-none mx-3 mb-2 mt-2"
        style={{ width: 'calc(100% - 24px)' }}
      >
        <option value="all">Все типы</option>
        <option value="new_message">Новые сообщения</option>
        <option value="assigned">Назначения</option>
        <option value="sla_warning">SLA нарушения</option>
        <option value="mention">Упоминания</option>
        <option value="status_change">Изменения статуса</option>
      </select>

      <div className="max-h-80 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="py-8 text-center text-[var(--text-muted)] text-sm">
            <Bell size={28} className="mx-auto mb-2 opacity-30" />
            Нет уведомлений
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-8 text-center text-[var(--text-muted)] text-sm">
            <Bell size={28} className="mx-auto mb-2 opacity-30" />
            Нет уведомлений этого типа
          </div>
        ) : (
          filtered.map(n => (
            <button key={n.id} onClick={() => handleClick(n)}
              className={`w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-[var(--bg-tertiary)] transition-colors border-b border-[var(--border)] last:border-0 ${!n.read ? 'bg-[var(--accent)]/5' : ''}`}>
              <div className="flex-shrink-0 mt-0.5 w-6 h-6 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center">
                {icons[n.type]}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${!n.read ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)]'}`}>{n.title}</p>
                <p className="text-xs text-[var(--text-muted)] truncate">{n.body}</p>
                <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                  {formatDistanceToNow(n.createdAt, { locale: ru, addSuffix: true })}
                </p>
              </div>
              {!n.read && <div className="w-2 h-2 rounded-full bg-[var(--accent)] flex-shrink-0 mt-1.5" />}
            </button>
          ))
        )}
      </div>

      {dndMode && (
        <div className="px-4 py-2 bg-yellow-500/10 border-t border-[var(--border)] text-xs text-yellow-400 flex items-center gap-2">
          <BellOff size={12} /> Режим «Не беспокоить» включён
        </div>
      )}
    </div>
  );
}
