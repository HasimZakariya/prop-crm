import { CheckCircle, UserPlus, AlertCircle, Clock } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { currentAgent } from '../data/mockData';
import { toastSuccess } from '../components/ui/Toast';
import PlatformIcon from '../components/PlatformIcon';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import type { Priority } from '../types';

const priorityOrder: Record<Priority, number> = { high: 0, normal: 1, low: 2 };

const priorityLabel: Record<Priority, string> = {
  high: 'Высокий',
  normal: 'Обычный',
  low: 'Низкий',
};

const priorityColor: Record<Priority, string> = {
  high: 'text-red-400 bg-red-400/10',
  normal: 'text-[var(--text-muted)] bg-[var(--bg-tertiary)]',
  low: 'text-blue-400 bg-blue-400/10',
};

export default function QueuePage() {
  const { conversations, assignAgent } = useAppStore();

  const queue = conversations
    .filter(c => !c.assignedAgentId && c.status !== 'closed')
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  const handleAssign = (convId: string) => {
    assignAgent(convId, currentAgent.id);
    toastSuccess('Диалог назначен вам');
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg-primary)]">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-[var(--text-primary)] text-xl font-bold">Очередь</h1>
          <p className="text-[var(--text-muted)] text-sm">
            Ожидают: {queue.length}
          </p>
        </div>

        {queue.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
            <CheckCircle size={48} className="text-green-400 opacity-60" />
            <p className="text-[var(--text-primary)] font-semibold">Очередь пуста</p>
            <p className="text-[var(--text-muted)] text-sm">Все диалоги обработаны</p>
          </div>
        ) : (
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="text-left text-[var(--text-muted)] text-xs font-medium px-4 py-3">Клиент</th>
                    <th className="text-left text-[var(--text-muted)] text-xs font-medium px-4 py-3">Платформа</th>
                    <th className="text-left text-[var(--text-muted)] text-xs font-medium px-4 py-3">Создан</th>
                    <th className="text-left text-[var(--text-muted)] text-xs font-medium px-4 py-3">Приоритет</th>
                    <th className="text-right text-[var(--text-muted)] text-xs font-medium px-4 py-3">Действие</th>
                  </tr>
                </thead>
                <tbody>
                  {queue.map((conv, i) => (
                    <tr
                      key={conv.id}
                      className={`border-b border-[var(--border)] last:border-0 hover:bg-[var(--bg-tertiary)] transition-colors ${i % 2 === 0 ? '' : ''}`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          {conv.priority === 'high' && (
                            <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
                          )}
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                            style={{ background: '#6366f140', color: '#6366f1' }}
                          >
                            {conv.client.name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[var(--text-primary)] text-sm font-medium truncate">{conv.client.name}</p>
                            <p className="text-[var(--text-muted)] text-xs truncate">{conv.client.username}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <PlatformIcon platform={conv.client.platform} size={14} />
                          <span className="text-[var(--text-secondary)] text-xs capitalize">{conv.client.platform}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 text-[var(--text-muted)] text-xs">
                          <Clock size={11} />
                          <span>{formatDistanceToNow(conv.createdAt, { locale: ru, addSuffix: true })}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColor[conv.priority]}`}>
                          {priorityLabel[conv.priority]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleAssign(conv.id)}
                          className="flex items-center gap-1.5 ml-auto px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-medium transition-colors"
                        >
                          <UserPlus size={12} />
                          Назначить мне
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
