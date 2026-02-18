import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import PlatformIcon from '../components/PlatformIcon';
import type { FunnelStage, Client } from '../types';

const STAGES: { key: FunnelStage; label: string; color: string; bg: string; border: string }[] = [
  { key: 'lead', label: 'Лиды', color: 'text-gray-400', bg: 'bg-gray-600/10', border: 'border-gray-600/30' },
  { key: 'evaluation', label: 'Evaluation', color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30' },
  { key: 'challenge', label: 'Challenge', color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/30' },
  { key: 'funded', label: 'Funded', color: 'text-green-400', bg: 'bg-green-400/10', border: 'border-green-400/30' },
];

function getUniqueClients(convList: { client: Client }[]): Client[] {
  const seen = new Set<string>();
  const result: Client[] = [];
  for (const c of convList) {
    if (!seen.has(c.client.id)) {
      seen.add(c.client.id);
      result.push(c.client);
    }
  }
  return result;
}

export default function FunnelPage() {
  const navigate = useNavigate();
  const { conversations, selectConversation } = useAppStore();

  const allClients = getUniqueClients(conversations);

  // Local state to allow drag-and-drop visual moves
  const [stageOverrides, setStageOverrides] = useState<Record<string, FunnelStage>>({});

  const getStage = (client: Client): FunnelStage | undefined =>
    stageOverrides[client.id] ?? client.funnelStage;

  // Drag state
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<FunnelStage | null>(null);

  const handleDragStart = (e: React.DragEvent, clientId: string) => {
    setDraggingId(clientId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, stage: FunnelStage) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setOverStage(stage);
  };

  const handleDrop = (e: React.DragEvent, stage: FunnelStage) => {
    e.preventDefault();
    if (draggingId) {
      setStageOverrides(prev => ({ ...prev, [draggingId]: stage }));
    }
    setDraggingId(null);
    setOverStage(null);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setOverStage(null);
  };

  const openChat = (clientId: string) => {
    const conv = conversations
      .filter(c => c.client.id === clientId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())[0];
    if (conv) {
      selectConversation(conv.id);
      navigate('/');
    }
  };

  return (
    <div className="flex-1 overflow-hidden bg-[var(--bg-primary)]">
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 flex-shrink-0">
          <h1 className="text-[var(--text-primary)] text-xl font-bold">Воронка</h1>
          <p className="text-[var(--text-muted)] text-sm">Kanban-доска по стадиям клиентов</p>
        </div>

        {/* Kanban board */}
        <div className="flex-1 overflow-x-auto px-6 pb-6">
          <div className="flex gap-4 h-full min-w-fit">
            {STAGES.map(stage => {
              const stageClients = allClients.filter(
                c => getStage(c) === stage.key
              );
              const isOver = overStage === stage.key;

              return (
                <div
                  key={stage.key}
                  className={`flex flex-col w-64 flex-shrink-0 rounded-xl border transition-colors ${
                    isOver ? 'border-[var(--accent)] bg-[var(--accent)]/5' : 'border-[var(--border)] bg-[var(--bg-secondary)]'
                  }`}
                  onDragOver={e => handleDragOver(e, stage.key)}
                  onDrop={e => handleDrop(e, stage.key)}
                  onDragLeave={() => setOverStage(null)}
                >
                  {/* Column header */}
                  <div className={`px-4 py-3 rounded-t-xl border-b border-[var(--border)] ${stage.bg}`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-semibold ${stage.color}`}>{stage.label}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${stage.bg} ${stage.color} border ${stage.border}`}>
                        {stageClients.length}
                      </span>
                    </div>
                  </div>

                  {/* Cards */}
                  <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {stageClients.length === 0 && (
                      <p className="text-[var(--text-muted)] text-xs text-center py-6">Нет клиентов</p>
                    )}
                    {stageClients.map(client => (
                      <div
                        key={client.id}
                        draggable
                        onDragStart={e => handleDragStart(e, client.id)}
                        onDragEnd={handleDragEnd}
                        className={`bg-[var(--bg-card)] border border-[var(--border)] rounded-lg p-3 cursor-grab active:cursor-grabbing transition-all ${
                          draggingId === client.id ? 'opacity-40 scale-95' : 'hover:border-[var(--accent)]/40'
                        }`}
                      >
                        {/* Client info */}
                        <div className="flex items-start gap-2 mb-2">
                          <div className="w-7 h-7 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-xs font-bold text-[var(--text-secondary)] flex-shrink-0">
                            {client.name.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[var(--text-primary)] text-xs font-semibold truncate">{client.name}</p>
                            <p className="text-[var(--text-muted)] text-[10px] truncate">{client.username}</p>
                          </div>
                          <PlatformIcon platform={client.platform} size={12} />
                        </div>

                        {client.accountType && (
                          <p className="text-[var(--text-muted)] text-[10px] mb-2 truncate">{client.accountType}</p>
                        )}

                        <button
                          onClick={() => openChat(client.id)}
                          className="w-full flex items-center justify-center gap-1 py-1 rounded-md bg-[var(--bg-tertiary)] hover:bg-[var(--accent)]/10 hover:text-[var(--accent)] text-[var(--text-muted)] text-[10px] transition-colors"
                        >
                          <MessageSquare size={10} />
                          Открыть чат
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
