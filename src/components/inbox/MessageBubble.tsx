import { useState, useEffect } from 'react';
import { Edit2, Trash2, Reply, Check } from 'lucide-react';
import type { Message } from '../../types';
import { mockAgents } from '../../data/mockData';
import { useAppStore } from '../../store/useAppStore';
import { format } from 'date-fns';

interface Props {
  message: Message;
  convId: string;
  showSenderLabel: boolean;
  clientName: string;
  onReply?: (msg: Message) => void;
  highlightQuery?: string;
  isNew?: boolean;
}

const QUICK_REACTIONS = ['👍', '✅', '❤️', '😊', '🔥', '⏰'];

function DeliveryTick({ status }: { status?: string }) {
  if (!status || status === 'sending') return <span className="text-[var(--text-muted)] text-[10px]">⏳</span>;
  if (status === 'sent') return <Check size={10} className="text-[var(--text-muted)]" />;
  if (status === 'delivered') return (
    <span className="flex">
      <Check size={10} className="text-[var(--text-muted)] -mr-1" />
      <Check size={10} className="text-[var(--text-muted)]" />
    </span>
  );
  if (status === 'read') return (
    <span className="flex">
      <Check size={10} className="text-blue-400 -mr-1" />
      <Check size={10} className="text-blue-400" />
    </span>
  );
  return null;
}

export default function MessageBubble({ message, convId, showSenderLabel, clientName, onReply }: Props) {
  const [showActions, setShowActions] = useState(false);
  const [showTimestamp, setShowTimestamp] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);

  useEffect(() => {
    if (!editing) setEditContent(message.content);
  }, [message.content, editing]);
  const { editMessage, deleteMessage, addReaction } = useAppStore();

  const isAgent = message.sender === 'agent';
  const agent = message.agentId ? mockAgents.find(a => a.id === message.agentId) : null;

  if (message.isInternal) {
    return (
      <div className="flex justify-center my-1">
        <div className="bg-yellow-900/20 border border-yellow-800/40 text-yellow-400 text-xs px-3 py-1.5 rounded-lg max-w-[80%]">
          🔒 <span className="font-medium">{agent?.name ?? 'Агент'}:</span> {message.content}
          <span className="text-yellow-600 ml-2">{format(message.timestamp, 'HH:mm')}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex ${isAgent ? 'justify-end' : 'justify-start'} group`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className={`max-w-[72%] flex flex-col ${isAgent ? 'items-end' : 'items-start'}`}>
        {showSenderLabel && (
          <span className="text-[10px] mb-0.5 mx-1" style={{ color: isAgent ? (agent?.color ?? 'var(--accent)') : 'var(--text-muted)' }}>
            {isAgent ? (agent?.name ?? 'Агент') : clientName}
          </span>
        )}

        <div className="relative flex items-end gap-1.5">
          {/* Agent actions — слева от пузыря */}
          {isAgent && showActions && !message.isDeleted && (
            <div className="flex items-center gap-0.5 animate-fade-in">
              <button onClick={() => deleteMessage(convId, message.id)}
                className="p-1 text-[var(--text-muted)] hover:text-red-400 bg-[var(--bg-card)] rounded transition-colors" title="Удалить">
                <Trash2 size={12} />
              </button>
              <button onClick={() => { setEditing(true); setEditContent(message.content); }}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-secondary)] bg-[var(--bg-card)] rounded transition-colors" title="Редактировать">
                <Edit2 size={12} />
              </button>
              <div className="flex gap-0.5 bg-[var(--bg-card)] rounded px-1 py-0.5">
                {QUICK_REACTIONS.map(e => (
                  <button key={e} onClick={() => addReaction(convId, message.id, e)} className="text-sm hover:scale-125 transition-transform">{e}</button>
                ))}
              </div>
            </div>
          )}

          <div
            className={`relative px-3 py-2 rounded-2xl text-sm leading-relaxed cursor-pointer select-text ${
              message.isDeleted ? 'opacity-50 italic' : ''
            } ${isAgent
              ? 'bg-[var(--accent)] text-white bubble-agent rounded-br-md'
              : 'bg-[var(--bg-tertiary)] text-[var(--text-primary)] bubble-client rounded-bl-md border border-[var(--border)]'
            }`}
            onClick={() => setShowTimestamp(s => !s)}
            style={{
              '--bubble-client': 'var(--bg-tertiary)',
              '--bubble-agent': 'var(--accent)',
            } as React.CSSProperties}
          >
            {editing ? (
              <div className="flex gap-1">
                <input
                  value={editContent}
                  onChange={e => setEditContent(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') { editMessage(convId, message.id, editContent); setEditing(false); }
                    if (e.key === 'Escape') setEditing(false);
                  }}
                  className="bg-transparent outline-none text-sm flex-1 border-b border-white/50"
                  autoFocus
                />
              </div>
            ) : (
              <span>{message.content}</span>
            )}
            {message.isEdited && !message.isDeleted && (
              <span className="text-[10px] opacity-60 ml-1">(ред.)</span>
            )}

            {/* Reactions */}
            {message.reactions && message.reactions.length > 0 && (
              <div className="flex gap-0.5 mt-1 flex-wrap">
                {message.reactions.map((r, i) => (
                  <span key={i} className="text-sm bg-black/20 rounded-full px-1">{r.emoji}</span>
                ))}
              </div>
            )}
          </div>

          {/* Client actions — справа от пузыря */}
          {!isAgent && showActions && !message.isDeleted && (
            <div className="flex items-center gap-0.5 animate-fade-in">
              <div className="flex gap-0.5 bg-[var(--bg-card)] rounded px-1 py-0.5">
                {QUICK_REACTIONS.map(e => (
                  <button key={e} onClick={() => addReaction(convId, message.id, e)} className="text-sm hover:scale-125 transition-transform">{e}</button>
                ))}
              </div>
              <button onClick={() => onReply?.(message)} className="p-1 text-[var(--text-muted)] hover:text-[var(--text-secondary)] bg-[var(--bg-card)] rounded transition-colors" title="Ответить">
                <Reply size={12} />
              </button>
            </div>
          )}
        </div>

        {/* Timestamp + delivery */}
        <div className={`flex items-center gap-1 mx-1 transition-all ${showTimestamp ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
          <span className="text-[10px] text-[var(--text-muted)]">{format(message.timestamp, 'HH:mm')}</span>
          {isAgent && <DeliveryTick status={message.deliveryStatus} />}
        </div>
      </div>
    </div>
  );
}
