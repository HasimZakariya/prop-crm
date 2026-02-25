import { useRef, useEffect, useState } from 'react';
import { ChevronDown, MoreHorizontal, Pin, Flag, ArrowDown, Search, X, Lock } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { mockAgents, currentAgent } from '../../data/mockData';
import PlatformIcon from '../PlatformIcon';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import type { Message, ConversationStatus, Priority } from '../../types';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { toastSuccess, toastInfo } from '../ui/Toast';
import confetti from 'canvas-confetti';

const platformNames: Record<string, string> = { telegram: 'Telegram', instagram: 'Instagram', whatsapp: 'WhatsApp' };
const priorityOptions: { value: Priority; label: string; icon: string }[] = [
  { value: 'high', label: 'Высокий', icon: '🔴' },
  { value: 'normal', label: 'Обычный', icon: '🟡' },
  { value: 'low', label: 'Низкий', icon: '⚪' },
];

function groupByDate(messages: Message[]) {
  const groups: { dateStr: string; messages: Message[] }[] = [];
  for (const msg of messages) {
    const key = format(msg.timestamp, 'yyyy-MM-dd');
    const last = groups[groups.length - 1];
    if (last?.dateStr === key) last.messages.push(msg);
    else groups.push({ dateStr: key, messages: [msg] });
  }
  return groups;
}

function dateLabel(dateStr: string) {
  const d = new Date(dateStr);
  const today = format(new Date(), 'yyyy-MM-dd');
  const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd');
  if (dateStr === today) return 'Сегодня';
  if (dateStr === yesterday) return 'Вчера';
  return format(d, 'd MMMM', { locale: ru });
}


export default function ChatWindow() {
  const { conversations, selectedId, changeStatus, assignAgent, changePriority, pinConversation, pinMessage, lockConversation } = useAppStore();
  const conv = conversations.find(c => c.id === selectedId);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showAssign, setShowAssign] = useState(false);
  const [showPriority, setShowPriority] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);

  // Фича 105: поиск в чате
  const [chatSearch, setChatSearch] = useState('');
  const [showChatSearch, setShowChatSearch] = useState(false);

  // Фича 131: SLA таймер
  const [slaDisplay, setSlaDisplay] = useState('');

  useEffect(() => {
    if (!conv?.slaDeadline) { setSlaDisplay(''); return; }
    const update = () => {
      const diff = conv.slaDeadline!.getTime() - Date.now();
      if (diff <= 0) { setSlaDisplay('⚠️ SLA просрочен'); return; }
      const m = Math.floor(diff / 60000);
      const h = Math.floor(m / 60);
      setSlaDisplay(h > 0 ? `SLA: ${h}ч ${m % 60}м` : `SLA: ${m}м`);
    };
    update();
    const t = setInterval(update, 30000);
    return () => clearInterval(t);
  }, [conv?.slaDeadline]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conv?.messages.length]);

  // Фича 105: keyboard shortcut Ctrl+F
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f' && selectedId) {
        e.preventDefault();
        setShowChatSearch(s => !s);
      }
      if (e.key === 'Escape') setShowChatSearch(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [selectedId]);

  // Фича 109: пробел для "взять в работу"
  useEffect(() => {
    const handleSpace = (e: KeyboardEvent) => {
      const active = document.activeElement;
      const inInput = active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement;
      if (e.code === 'Space' && !inInput && conv && conv.status === 'new') {
        e.preventDefault();
        handleStatusChange('active');
      }
    };
    document.addEventListener('keydown', handleSpace);
    return () => document.removeEventListener('keydown', handleSpace);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conv?.status, conv?.id]);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distFromBottom > 200);
  };

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  const handleStatusChange = (status: ConversationStatus) => {
    if (!conv) return;
    changeStatus(conv.id, status);
    if (status === 'closed') {
      confetti({ particleCount: 60, spread: 55, origin: { y: 0.7 }, colors: ['#6366f1', '#8b5cf6', '#a855f7'] });
      toastSuccess('Диалог закрыт', `${conv.client.name} — завершено`);
    } else if (status === 'active') {
      toastInfo('Диалог взят в работу', conv.client.name);
    }
  };

  if (!conv) return null;

  const assignedAgent = conv.assignedAgentId ? mockAgents.find(a => a.id === conv.assignedAgentId) : null;
  const visibleMessages = conv.messages.filter(m => !m.isInternal);
  const groups = groupByDate(visibleMessages);
  const firstUnreadIdx = conv.messages.findIndex(m => !m.read && m.sender === 'client');

  // Фича 101: закреплённое сообщение
  const pinnedMsg = conv.pinnedMessageId ? conv.messages.find(m => m.id === conv.pinnedMessageId) : null;

  return (
    <div className="flex-1 flex flex-col h-full min-w-0 animate-fade-in">
      {/* Header */}
      <div className="px-4 py-2.5 border-b border-[var(--border)] bg-[var(--bg-secondary)] flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white"
              style={{ background: `linear-gradient(135deg, ${conv.client.isVip ? '#f59e0b' : 'var(--accent)'}aa, ${conv.client.isVip ? '#f59e0b' : 'var(--accent)'}66)` }}>
              {conv.client.name.charAt(0)}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5"><PlatformIcon platform={conv.client.platform} size={13} /></div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[var(--text-primary)] font-medium text-sm">{conv.client.name}</span>
              {/* Фича 129: индикатор блокировки */}
              {conv.isLocked && <span className="text-yellow-400 text-xs">🔒</span>}
              {conv.client.isVip && <span className="text-xs">⭐ VIP</span>}
              <span className="text-[var(--text-muted)] text-xs">{conv.client.username}</span>
            </div>
            <div className="text-[var(--text-muted)] text-xs flex items-center gap-1">
              <span>{platformNames[conv.client.platform]}</span>
              {conv.client.accountType && <><span>·</span><span>{conv.client.accountType}</span></>}
              {conv.client.country && <><span>·</span><span>{conv.client.country}</span></>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Фича 131: SLA таймер */}
          {slaDisplay && (
            <span className={`text-[10px] px-2 py-0.5 rounded-full border ${conv.slaDeadline && conv.slaDeadline.getTime() < Date.now() ? 'text-red-400 border-red-400/30 bg-red-400/10' : 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10'}`}>
              {slaDisplay}
            </span>
          )}

          {/* Priority */}
          <div className="relative">
            <button onClick={() => setShowPriority(!showPriority)}
              data-tooltip="Приоритет"
              className="text-xs px-2 py-1 rounded-lg bg-[var(--bg-tertiary)] hover:bg-[var(--border)] transition-colors flex items-center gap-1">
              {priorityOptions.find(p => p.value === conv.priority)?.icon}
              <ChevronDown size={10} className="text-[var(--text-muted)]" />
            </button>
            {showPriority && (
              <div className="absolute right-0 top-full mt-1 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-xl z-20 overflow-hidden animate-fade-in-scale">
                {priorityOptions.map(p => (
                  <button key={p.value} onClick={() => { changePriority(conv.id, p.value); setShowPriority(false); }}
                    className={`w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-[var(--bg-tertiary)] transition-colors ${conv.priority === p.value ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'}`}>
                    {p.icon} {p.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Assign */}
          <div className="relative">
            <button onClick={() => setShowAssign(!showAssign)}
              className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-[var(--bg-tertiary)] hover:bg-[var(--border)] text-[var(--text-secondary)] transition-colors">
              {assignedAgent ? (
                <>
                  <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                    style={{ background: `linear-gradient(135deg, ${assignedAgent.color}, ${assignedAgent.color}99)` }}>
                    {assignedAgent.initials}
                  </span>
                  <span className="hidden md:block">{assignedAgent.name}</span>
                </>
              ) : <span className="text-[var(--text-muted)]">Назначить</span>}
              <ChevronDown size={10} className="text-[var(--text-muted)]" />
            </button>
            {showAssign && (
              <div className="absolute right-0 top-full mt-1 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-xl z-20 w-52 overflow-hidden animate-fade-in-scale">
                {/* Фича 143: кнопка "Назначить мне" */}
                <button onClick={() => { assignAgent(conv.id, currentAgent.id); setShowAssign(false); toastSuccess('Назначено вам'); }}
                  className="w-full flex items-center gap-2 px-3 py-2 hover:bg-[var(--accent)]/10 transition-colors border-b border-[var(--border)]">
                  <span className="text-[10px] text-[var(--accent)]">⚡</span>
                  <span className="text-xs font-medium text-[var(--accent)]">Назначить мне</span>
                </button>
                {mockAgents.map(agent => (
                  <button key={agent.id} onClick={() => { assignAgent(conv.id, agent.id); setShowAssign(false); toastInfo(`Назначен ${agent.name}`); }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-[var(--bg-tertiary)] transition-colors">
                    <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                      style={{ background: `linear-gradient(135deg, ${agent.color}, ${agent.color}99)` }}>
                      {agent.initials}
                    </span>
                    <div className="text-left flex-1">
                      <p className="text-xs font-medium text-[var(--text-primary)]">{agent.name}</p>
                      <p className="text-[10px] text-[var(--text-muted)]">{agent.shiftStart}–{agent.shiftEnd}</p>
                    </div>
                    <div className={`w-1.5 h-1.5 rounded-full ${agent.isOnline ? 'bg-green-400' : 'bg-[var(--text-muted)]'}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Status button */}
          {conv.status !== 'closed' ? (
            <button onClick={() => handleStatusChange(conv.status === 'new' ? 'active' : 'closed')}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all hover:scale-105 active:scale-95 ${
                conv.status === 'new' ? 'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white' :
                'bg-[var(--bg-tertiary)] hover:bg-[var(--border)] text-green-400'
              }`}>
              {conv.status === 'new' ? 'Взять в работу' : 'Закрыть диалог'}
            </button>
          ) : (
            <button onClick={() => handleStatusChange('active')}
              className="text-xs px-3 py-1.5 rounded-lg bg-[var(--bg-tertiary)] hover:bg-[var(--border)] text-[var(--text-muted)] transition-colors">
              Переоткрыть
            </button>
          )}

          {/* More menu */}
          <div className="relative">
            <button onClick={() => setShowMore(!showMore)}
              className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors rounded-lg hover:bg-[var(--bg-tertiary)]">
              <MoreHorizontal size={15} />
            </button>
            {showMore && (
              <div className="absolute right-0 top-full mt-1 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-xl z-20 w-44 overflow-hidden animate-fade-in-scale">
                <button onClick={() => { pinConversation(conv.id); setShowMore(false); toastInfo(conv.isPinned ? 'Откреплено' : 'Закреплено'); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors">
                  <Pin size={13} /> {conv.isPinned ? 'Открепить' : 'Закрепить'}
                </button>
                {/* Фича 129: блокировка диалога */}
                <button onClick={() => { lockConversation(conv.id, !conv.isLocked); setShowMore(false); toastInfo(conv.isLocked ? 'Диалог разблокирован' : 'Диалог заблокирован'); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors">
                  <Lock size={13} /> {conv.isLocked ? 'Разблокировать' : 'Заблокировать'}
                </button>
                <button onClick={() => { setShowMore(false); toastInfo('Жалоба отправлена', conv.client.name); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors">
                  <Flag size={13} /> Пожаловаться
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Фича 101: закреплённое сообщение */}
      {pinnedMsg && (
        <div className="px-4 py-2 bg-[var(--accent)]/10 border-b border-[var(--accent)]/20 flex items-center gap-2 cursor-pointer"
          onClick={() => document.getElementById(`msg-${pinnedMsg.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>
          <Pin size={12} className="text-[var(--accent)] flex-shrink-0" />
          <span className="text-xs text-[var(--accent)] font-medium">Закреплено:</span>
          <span className="text-xs text-[var(--text-secondary)] truncate">{pinnedMsg.content}</span>
          <button onClick={e => { e.stopPropagation(); pinMessage(conv.id, pinnedMsg.id); }}
            className="ml-auto text-[var(--text-muted)] hover:text-[var(--text-secondary)] flex-shrink-0">
            <X size={12} />
          </button>
        </div>
      )}

      {/* Фича 105: поиск в чате */}
      {showChatSearch && (
        <div className="flex items-center gap-2 px-4 py-2 bg-[var(--bg-secondary)] border-b border-[var(--border)] animate-fade-in">
          <Search size={13} className="text-[var(--text-muted)]" />
          <input
            autoFocus
            value={chatSearch}
            onChange={e => setChatSearch(e.target.value)}
            placeholder="Поиск в чате..."
            className="flex-1 bg-transparent text-[var(--text-primary)] text-sm outline-none placeholder:text-[var(--text-muted)]"
          />
          {chatSearch && <span className="text-[10px] text-[var(--text-muted)]">
            {visibleMessages.filter(m => m.content.toLowerCase().includes(chatSearch.toLowerCase())).length} совп.
          </span>}
          <button onClick={() => { setShowChatSearch(false); setChatSearch(''); }} className="text-[var(--text-muted)] hover:text-[var(--text-secondary)]">
            <X size={13} />
          </button>
        </div>
      )}

      {/* Messages — Фича 10: fade между диалогами */}
      <div key={conv.id} ref={containerRef} onScroll={handleScroll}
        className="flex-1 overflow-y-auto py-4 px-4 space-y-1 chat-bg animate-conv-fade">
        {groups.map((group, gi) => (
          <div key={gi}>
            {/* Date divider */}
            <div className="flex items-center gap-3 my-3">
              <div className="flex-1 h-px bg-[var(--border)]" />
              <span className="text-[10px] text-[var(--text-muted)] bg-[var(--bg-primary)] px-2 py-0.5 rounded-full border border-[var(--border)]">
                {dateLabel(group.dateStr)}
              </span>
              <div className="flex-1 h-px bg-[var(--border)]" />
            </div>

            <div className="space-y-0.5">
              {group.messages.map((msg, mi) => {
                const prevMsg = mi > 0 ? group.messages[mi - 1] : null;
                const showLabel = !prevMsg || prevMsg.sender !== msg.sender || prevMsg.agentId !== msg.agentId;
                const isFirstUnread = firstUnreadIdx !== -1 && conv.messages.indexOf(msg) === firstUnreadIdx;
                // Фича 1: bounce анимация для последнего нового сообщения
                const isNew = mi === group.messages.length - 1 && gi === groups.length - 1;

                return (
                  <div key={msg.id} className="animate-slide-in">
                    {isFirstUnread && firstUnreadIdx >= 0 && (
                      <div className="flex items-center gap-2 my-2">
                        <div className="flex-1 h-px bg-[var(--accent)]/30" />
                        <span className="text-[10px] text-[var(--accent)] bg-[var(--accent)]/10 px-2 py-0.5 rounded-full">Новые сообщения</span>
                        <div className="flex-1 h-px bg-[var(--accent)]/30" />
                      </div>
                    )}
                    <MessageBubble
                      message={msg}
                      convId={conv.id}
                      showSenderLabel={showLabel}
                      clientName={conv.client.name}
                      onReply={setReplyTo}
                      highlightQuery={chatSearch}
                      isNew={isNew}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Scroll to bottom button */}
      {showScrollBtn && (
        <button onClick={scrollToBottom}
          className="absolute bottom-24 right-6 w-9 h-9 bg-[var(--bg-card)] border border-[var(--border)] rounded-full shadow-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-all animate-fade-in z-10">
          <ArrowDown size={15} />
        </button>
      )}

      <MessageInput convId={conv.id} isClosed={conv.status === 'closed'} replyTo={replyTo} onClearReply={() => setReplyTo(null)} />
    </div>
  );
}
