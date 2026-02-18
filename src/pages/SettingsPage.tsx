import { useState } from 'react';
import { Settings, Users, FileText, Tag, Clock, AlertTriangle, Link } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { mockAgents } from '../data/mockData';
import { toastSuccess, toastInfo } from '../components/ui/Toast';

const tabs = [
  { id: 'general', label: 'Общие', icon: <Settings size={15} /> },
  { id: 'agents', label: 'Агенты', icon: <Users size={15} /> },
  { id: 'templates', label: 'Шаблоны', icon: <FileText size={15} /> },
  { id: 'tags', label: 'Теги', icon: <Tag size={15} /> },
  { id: 'sla', label: 'SLA', icon: <Clock size={15} /> },
  { id: 'integrations', label: 'Интеграции', icon: <Link size={15} /> },
];

function GeneralTab() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-medium text-[var(--text-primary)] mb-3">Компания</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">Название</label>
            <input defaultValue="Prop Trading Company" className="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] text-[var(--text-primary)] text-sm px-3 py-2 rounded-lg outline-none focus:ring-1 focus:ring-[var(--accent)]" />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">Язык интерфейса</label>
            <select className="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] text-[var(--text-primary)] text-sm px-3 py-2 rounded-lg outline-none">
              <option>Русский</option><option>English</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">Часовой пояс</label>
            <select className="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] text-[var(--text-primary)] text-sm px-3 py-2 rounded-lg outline-none">
              <option>UTC+3 (Москва)</option><option>UTC+5 (Алматы)</option><option>UTC+0 (London)</option>
            </select>
          </div>
        </div>
      </div>
      <div>
        <h3 className="text-sm font-medium text-[var(--text-primary)] mb-3">Рабочие часы</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">Начало</label>
            <input type="time" defaultValue="09:00" className="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] text-[var(--text-primary)] text-sm px-3 py-2 rounded-lg outline-none focus:ring-1 focus:ring-[var(--accent)]" />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">Конец</label>
            <input type="time" defaultValue="21:00" className="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] text-[var(--text-primary)] text-sm px-3 py-2 rounded-lg outline-none focus:ring-1 focus:ring-[var(--accent)]" />
          </div>
        </div>
      </div>
      <button onClick={() => toastSuccess('Настройки сохранены')} className="bg-[var(--accent)] text-white text-sm px-4 py-2 rounded-lg hover:bg-[var(--accent-hover)] transition-colors">
        Сохранить
      </button>
    </div>
  );
}

function AgentsTab() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-medium text-[var(--text-primary)]">Агенты ({mockAgents.length})</h3>
        <button onClick={() => toastInfo('Добавление агента', 'Доступно в полной версии')} className="text-xs px-3 py-1.5 bg-[var(--accent)] text-white rounded-lg hover:bg-[var(--accent-hover)] transition-colors">+ Добавить агента</button>
      </div>
      <div className="space-y-2">
        {mockAgents.map(agent => (
          <div key={agent.id} className="flex items-center gap-3 bg-[var(--bg-tertiary)] rounded-xl p-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white"
              style={{ background: `linear-gradient(135deg, ${agent.color}, ${agent.color}99)` }}>
              {agent.initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm text-[var(--text-primary)] font-medium">{agent.name}</p>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${agent.isOnline ? 'bg-green-900/40 text-green-400' : 'bg-gray-800 text-gray-500'}`}>
                  {agent.isOnline ? 'Онлайн' : 'Оффлайн'}
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">{agent.email} · {agent.role} · {agent.shiftStart}–{agent.shiftEnd}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-yellow-400">★ {agent.csatScore}</span>
              <button onClick={() => toastInfo('Редактирование агента', 'Доступно в полной версии')} className="text-xs text-[var(--accent)] hover:underline">Ред.</button>
              <button onClick={() => toastInfo('Удаление агента', 'Доступно в полной версии')} className="text-xs text-red-400 hover:underline">Удалить</button>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-xl p-4">
        <h4 className="text-xs font-medium text-[var(--text-primary)] mb-2">Расписание смен (неделя)</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr>
                <th className="text-left text-[var(--text-muted)] font-normal pb-2 pr-3">Агент</th>
                {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(d => (
                  <th key={d} className="text-[var(--text-muted)] font-normal pb-2 px-1 text-center">{d}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {mockAgents.map(agent => (
                <tr key={agent.id}>
                  <td className="py-2 pr-3 text-[var(--text-secondary)]">{agent.name}</td>
                  {[0,1,2,3,4,5,6].map(day => (
                    <td key={day} className="py-2 px-1 text-center">
                      {day < 5 ? (
                        <span className="text-[var(--accent)] text-[10px]">{agent.shiftStart}</span>
                      ) : (
                        <span className="text-[var(--text-muted)] text-[10px]">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function TemplatesTab() {
  const { templates, deleteTemplate } = useAppStore();
  const [search, setSearch] = useState('');
  const filtered = templates.filter(t => !search || t.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-medium text-[var(--text-primary)]">Шаблоны ответов</h3>
        <button onClick={() => toastInfo('Создание шаблона', 'Доступно в полной версии')} className="text-xs px-3 py-1.5 bg-[var(--accent)] text-white rounded-lg hover:bg-[var(--accent-hover)] transition-colors">+ Создать</button>
      </div>
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск шаблонов..."
        className="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] text-[var(--text-primary)] text-xs px-3 py-2 rounded-lg outline-none focus:ring-1 focus:ring-[var(--accent)] placeholder:text-[var(--text-muted)]" />
      <div className="space-y-2">
        {filtered.map(t => (
          <div key={t.id} className="bg-[var(--bg-tertiary)] rounded-xl p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-[var(--text-primary)]">{t.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-card)] text-[var(--text-muted)]">{t.category}</span>
                  {t.isPublic && <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-900/30 text-green-400">Публичный</span>}
                  <span className="text-[10px] text-[var(--text-muted)]">×{t.usageCount}</span>
                </div>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">{t.content}</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button onClick={() => toastInfo('Редактирование шаблона', 'Доступно в полной версии')} className="text-xs text-[var(--accent)] hover:underline">Ред.</button>
                <button onClick={() => deleteTemplate(t.id)} className="text-xs text-red-400 hover:underline">Удалить</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TagsTab() {
  const { tagConfigs, addTagConfig, deleteTagConfig } = useAppStore();
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('#6366f1');

  const handleAdd = () => {
    if (!newName.trim()) return;
    addTagConfig({ id: `tag_${Date.now()}`, name: newName.trim().toLowerCase(), color: newColor });
    setNewName('');
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-[var(--text-primary)]">Управление тегами</h3>
      <div className="flex gap-2">
        <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Название тега"
          className="flex-1 bg-[var(--bg-tertiary)] border border-[var(--border)] text-[var(--text-primary)] text-xs px-3 py-2 rounded-lg outline-none focus:ring-1 focus:ring-[var(--accent)] placeholder:text-[var(--text-muted)]" />
        <input type="color" value={newColor} onChange={e => setNewColor(e.target.value)} className="w-9 h-9 rounded-lg border border-[var(--border)] cursor-pointer bg-[var(--bg-tertiary)]" />
        <button onClick={handleAdd} className="text-xs px-3 py-2 bg-[var(--accent)] text-white rounded-lg hover:bg-[var(--accent-hover)] transition-colors">+ Добавить</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {tagConfigs.map(tag => (
          <div key={tag.id} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border"
            style={{ borderColor: tag.color + '40', backgroundColor: tag.color + '15' }}>
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: tag.color }} />
            <span className="text-xs font-medium" style={{ color: tag.color }}>#{tag.name}</span>
            <button onClick={() => deleteTagConfig(tag.id)} className="text-[var(--text-muted)] hover:text-red-400 transition-colors text-[10px]">✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function SLATab() {
  return (
    <div className="space-y-6">
      <h3 className="text-sm font-medium text-[var(--text-primary)]">Настройки SLA</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-xs text-[var(--text-muted)] mb-1">Время первого ответа (минут)</label>
          <input type="number" defaultValue={30} className="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] text-[var(--text-primary)] text-sm px-3 py-2 rounded-lg outline-none focus:ring-1 focus:ring-[var(--accent)]" />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-muted)] mb-1">Время решения (часов)</label>
          <input type="number" defaultValue={24} className="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] text-[var(--text-primary)] text-sm px-3 py-2 rounded-lg outline-none focus:ring-1 focus:ring-[var(--accent)]" />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-muted)] mb-1">Уведомить при нарушении SLA</label>
          <select className="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] text-[var(--text-primary)] text-sm px-3 py-2 rounded-lg outline-none">
            <option>Только супервизора</option><option>Всех агентов</option><option>Никого</option>
          </select>
        </div>
      </div>
      <div className="bg-yellow-900/10 border border-yellow-800/30 rounded-xl p-3">
        <div className="flex items-start gap-2">
          <AlertTriangle size={14} className="text-yellow-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-yellow-400">Диалоги без ответа более 30 минут будут выделены красным в списке</p>
        </div>
      </div>
      <button onClick={() => toastSuccess('SLA настройки сохранены')} className="bg-[var(--accent)] text-white text-sm px-4 py-2 rounded-lg hover:bg-[var(--accent-hover)] transition-colors">Сохранить</button>
    </div>
  );
}

function IntegrationsTab() {
  const platforms = [
    { name: 'Telegram', icon: '✈️', status: 'connected', desc: 'Личный аккаунт подключён через MTProto' },
    { name: 'Instagram', icon: '📸', status: 'pending', desc: 'Meta Business API — ожидает подключения' },
    { name: 'WhatsApp', icon: '💬', status: 'disconnected', desc: 'WhatsApp Cloud API — не настроен' },
    { name: 'Webhook', icon: '🔗', status: 'disconnected', desc: 'Исходящие вебхуки для интеграций' },
  ];
  const statusStyles: Record<string, string> = {
    connected: 'bg-green-900/30 text-green-400',
    pending: 'bg-yellow-900/30 text-yellow-400',
    disconnected: 'bg-gray-800 text-gray-500',
  };
  const statusLabels: Record<string, string> = { connected: '✓ Подключён', pending: '⏳ Ожидание', disconnected: 'Не настроен' };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-[var(--text-primary)]">Интеграции платформ</h3>
      <div className="space-y-3">
        {platforms.map(p => (
          <div key={p.name} className="flex items-center gap-4 bg-[var(--bg-tertiary)] rounded-xl p-4">
            <span className="text-2xl">{p.icon}</span>
            <div className="flex-1">
              <p className="text-sm font-medium text-[var(--text-primary)]">{p.name}</p>
              <p className="text-xs text-[var(--text-muted)]">{p.desc}</p>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full ${statusStyles[p.status]}`}>{statusLabels[p.status]}</span>
            {p.status !== 'connected' && (
              <button onClick={() => toastInfo(`Настройка ${p.name}`, 'Доступно в полной версии')} className="text-xs px-3 py-1.5 bg-[var(--accent)] text-white rounded-lg hover:bg-[var(--accent-hover)] transition-colors">Настроить</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const tabComponents: Record<string, React.ReactNode> = {
  general: <GeneralTab />,
  agents: <AgentsTab />,
  templates: <TemplatesTab />,
  tags: <TagsTab />,
  sla: <SLATab />,
  integrations: <IntegrationsTab />,
};

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg-primary)]">
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-6">
          <h1 className="text-[var(--text-primary)] text-xl font-bold">Настройки</h1>
          <p className="text-[var(--text-muted)] text-sm">Управление CRM системой</p>
        </div>
        <div className="flex gap-6">
          {/* Sidebar nav */}
          <div className="w-44 flex-shrink-0">
            <nav className="space-y-0.5">
              {tabs.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[var(--accent)]/10 text-[var(--accent)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
                  }`}>
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
          {/* Content */}
          <div className="flex-1 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5 animate-fade-in">
            {tabComponents[activeTab]}
          </div>
        </div>
      </div>
    </div>
  );
}
