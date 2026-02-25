import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, ChevronDown } from 'lucide-react';
import type { Conversation, Message } from '../types';
import { mockAgents } from '../data/mockData';
import PlatformIcon from './PlatformIcon';

interface Props {
  conversation: Conversation;
  onSendMessage: (text: string) => void;
  onStatusChange: (status: 'active' | 'closed') => void;
  onAssign: (agentId: string) => void;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(date: Date): string {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return 'Сегодня';
  if (date.toDateString() === yesterday.toDateString()) return 'Вчера';
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}

function groupMessagesByDate(messages: Message[]): Array<{ date: string; messages: Message[] }> {
  const groups: Record<string, Message[]> = {};
  for (const msg of messages) {
    const key = msg.timestamp.toDateString();
    if (!groups[key]) groups[key] = [];
    groups[key].push(msg);
  }
  return Object.entries(groups).map(([, messages]) => ({
    date: formatDate(messages[0].timestamp),
    messages,
  }));
}

const platformNames = { telegram: 'Telegram', instagram: 'Instagram', whatsapp: 'WhatsApp' };

export default function ChatWindow({ conversation, onSendMessage, onStatusChange, onAssign }: Props) {
  const [input, setInput] = useState('');
  const [showAssign, setShowAssign] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const assignedAgent = conversation.assignedAgentId
    ? mockAgents.find(a => a.id === conversation.assignedAgentId)
    : null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation.messages]);

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    onSendMessage(text);
    setInput('');
  };

  const groups = groupMessagesByDate(conversation.messages);

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-950 min-w-0">
      {/* Chat Header */}
      <div className="px-4 py-3 border-b border-gray-800 bg-gray-900 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gray-700 flex items-center justify-center text-sm font-medium text-gray-300">
            {conversation.client.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-white font-medium text-sm">{conversation.client.name}</span>
              <PlatformIcon platform={conversation.client.platform} size={14} />
              <span className="text-gray-500 text-xs">{conversation.client.username}</span>
            </div>
            <div className="text-gray-500 text-xs">
              {platformNames[conversation.client.platform]}
              {conversation.client.accountType && ` • ${conversation.client.accountType}`}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Assign */}
          <div className="relative">
            <button
              onClick={() => setShowAssign(!showAssign)}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors"
            >
              {assignedAgent ? (
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ backgroundColor: assignedAgent.color }}
                >
                  {assignedAgent.initials}
                </span>
              ) : (
                <span className="text-gray-500">Назначить</span>
              )}
              {assignedAgent && <span>{assignedAgent.name}</span>}
              <ChevronDown size={12} className="text-gray-500" />
            </button>
            {showAssign && (
              <div className="absolute right-0 top-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-10 w-48 overflow-hidden">
                {mockAgents.map(agent => (
                  <button
                    key={agent.id}
                    onClick={() => { onAssign(agent.id); setShowAssign(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors"
                  >
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                      style={{ backgroundColor: agent.color }}
                    >
                      {agent.initials}
                    </span>
                    <div className="text-left">
                      <div className="text-xs font-medium">{agent.name}</div>
                      <div className="text-xs text-gray-500">{agent.shiftStart}–{agent.shiftEnd}</div>
                    </div>
                    <div className={`ml-auto w-1.5 h-1.5 rounded-full ${agent.isOnline ? 'bg-green-400' : 'bg-gray-600'}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Status */}
          {conversation.status !== 'closed' ? (
            <button
              onClick={() => onStatusChange(conversation.status === 'new' ? 'active' : 'closed')}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                conversation.status === 'new'
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  : 'bg-green-900/50 hover:bg-gray-700 text-green-400'
              }`}
            >
              {conversation.status === 'new' ? 'Взять в работу' : 'Закрыть'}
            </button>
          ) : (
            <button
              onClick={() => onStatusChange('active')}
              className="text-xs px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 transition-colors"
            >
              Переоткрыть
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {groups.map((group, gi) => (
          <div key={gi}>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-gray-800" />
              <span className="text-xs text-gray-600 px-2">{group.date}</span>
              <div className="flex-1 h-px bg-gray-800" />
            </div>
            <div className="space-y-1">
              {group.messages.map((msg, mi) => {
                const isAgent = msg.sender === 'agent';
                const agent = msg.agentId ? mockAgents.find(a => a.id === msg.agentId) : null;
                const prevMsg = mi > 0 ? group.messages[mi - 1] : null;
                const showSenderLabel = !prevMsg || prevMsg.sender !== msg.sender;

                return (
                  <div key={msg.id} className={`flex ${isAgent ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] ${isAgent ? 'items-end' : 'items-start'} flex flex-col`}>
                      {showSenderLabel && !isAgent && (
                        <span className="text-xs text-gray-500 mb-1 ml-1">{conversation.client.name}</span>
                      )}
                      {showSenderLabel && isAgent && agent && (
                        <span className="text-xs mb-1 mr-1" style={{ color: agent.color }}>
                          {agent.name}
                        </span>
                      )}
                      <div
                        className={`px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                          isAgent
                            ? 'bg-indigo-600 text-white rounded-br-md'
                            : 'bg-gray-800 text-gray-200 rounded-bl-md'
                        }`}
                      >
                        {msg.content}
                      </div>
                      <span className="text-xs text-gray-600 mt-0.5 mx-1">
                        {formatTime(msg.timestamp)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-gray-800 bg-gray-900 flex-shrink-0">
        {conversation.status === 'closed' ? (
          <div className="text-center text-gray-600 text-sm py-2">Диалог закрыт</div>
        ) : (
          <div className="flex items-end gap-2">
            <button className="text-gray-600 hover:text-gray-400 p-2 transition-colors">
              <Paperclip size={18} />
            </button>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Написать сообщение... (Enter — отправить)"
              rows={1}
              className="flex-1 bg-gray-800 text-gray-200 text-sm px-3 py-2 rounded-xl outline-none focus:ring-1 focus:ring-indigo-500 placeholder-gray-600 resize-none"
              style={{ minHeight: '38px', maxHeight: '120px' }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white p-2 rounded-xl transition-colors"
            >
              <Send size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
