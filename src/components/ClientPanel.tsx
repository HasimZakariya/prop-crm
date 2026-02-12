import { User, Clock, Tag, BarChart2, X } from 'lucide-react';
import type { Conversation } from '../types';
import { mockAgents } from '../data/mockData';
import PlatformIcon from './PlatformIcon';

interface Props {
  conversation: Conversation;
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
}

const platformNames = { telegram: 'Telegram', instagram: 'Instagram', whatsapp: 'WhatsApp' };

export default function ClientPanel({ conversation, onAddTag, onRemoveTag }: Props) {
  const { client } = conversation;
  const assignedAgent = conversation.assignedAgentId
    ? mockAgents.find(a => a.id === conversation.assignedAgentId)
    : null;

  const handleAddTag = () => {
    const tag = prompt('Введите тег:');
    if (tag?.trim()) onAddTag(tag.trim().toLowerCase());
  };

  return (
    <div className="w-72 flex-shrink-0 bg-gray-900 border-l border-gray-800 overflow-y-auto">
      {/* Client header */}
      <div className="p-4 border-b border-gray-800 text-center">
        <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center text-2xl font-medium text-gray-300 mx-auto mb-3">
          {client.name.charAt(0)}
        </div>
        <h2 className="text-white font-semibold">{client.name}</h2>
        <div className="flex items-center justify-center gap-1.5 mt-1 text-gray-400 text-sm">
          <PlatformIcon platform={client.platform} size={14} />
          <span>{client.username}</span>
        </div>
        {client.accountType && (
          <span className="inline-block mt-2 text-xs px-2 py-0.5 bg-indigo-900/50 text-indigo-400 rounded-full">
            {client.accountType}
          </span>
        )}
      </div>

      {/* Info blocks */}
      <div className="p-4 space-y-4">

        {/* Details */}
        <div>
          <h3 className="text-xs text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
            <User size={12} /> Информация
          </h3>
          <div className="space-y-2">
            <Row label="Платформа" value={platformNames[client.platform]} />
            <Row label="ID" value={client.platformId} mono />
            <Row label="Страна" value={client.country} />
            <Row label="Клиент с" value={new Date(client.joinedAt).toLocaleDateString('ru-RU')} />
          </div>
        </div>

        {/* Conversation */}
        <div>
          <h3 className="text-xs text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
            <Clock size={12} /> Диалог
          </h3>
          <div className="space-y-2">
            <Row label="Создан" value={conversation.createdAt.toLocaleDateString('ru-RU')} />
            <Row label="Сообщений" value={String(conversation.messages.length)} />
            <Row
              label="Агент"
              value={assignedAgent?.name ?? '—'}
              valueStyle={assignedAgent ? { color: assignedAgent.color } : undefined}
            />
          </div>
        </div>

        {/* Tags */}
        <div>
          <h3 className="text-xs text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
            <Tag size={12} /> Теги
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {conversation.tags.map(tag => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-gray-800 text-gray-400 rounded-full"
              >
                #{tag}
                <button onClick={() => onRemoveTag(tag)} className="hover:text-red-400 transition-colors">
                  <X size={10} />
                </button>
              </span>
            ))}
            <button
              onClick={handleAddTag}
              className="text-xs px-2 py-0.5 bg-gray-800 text-gray-600 rounded-full hover:text-gray-400 transition-colors"
            >
              + добавить
            </button>
          </div>
        </div>

        {/* Quick stats */}
        <div>
          <h3 className="text-xs text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
            <BarChart2 size={12} /> Быстрые ответы
          </h3>
          <div className="space-y-1">
            {QUICK_REPLIES.map((qr, i) => (
              <button
                key={i}
                className="w-full text-left text-xs text-gray-400 hover:text-gray-200 px-2 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
              >
                {qr}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, mono, valueStyle }: {
  label: string;
  value: string;
  mono?: boolean;
  valueStyle?: React.CSSProperties;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-gray-500">{label}</span>
      <span
        className={`text-xs text-gray-300 ${mono ? 'font-mono text-gray-500' : ''}`}
        style={valueStyle}
      >
        {value}
      </span>
    </div>
  );
}

const QUICK_REPLIES = [
  'Спасибо за обращение! Проверяю...',
  'Добрый день! Чем могу помочь?',
  'Обработка занимает 24-48 часов.',
  'Ваши документы приняты на проверку.',
  'Для уточнения потребуется ваш ID.',
];
