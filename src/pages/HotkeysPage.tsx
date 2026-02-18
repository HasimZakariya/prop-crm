import { Keyboard } from 'lucide-react';

interface KbdRowProps {
  action: string;
  keys: string[];
}

function KbdRow({ action, keys }: KbdRowProps) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-[var(--border)] last:border-0">
      <span className="text-[var(--text-secondary)] text-sm">{action}</span>
      <div className="flex items-center gap-1">
        {keys.map((key, i) => (
          <span key={i} className="flex items-center gap-1">
            <kbd className="border border-[var(--border)] rounded px-1.5 py-0.5 text-xs font-mono bg-[var(--bg-tertiary)] text-[var(--text-secondary)]">
              {key}
            </kbd>
            {i < keys.length - 1 && (
              <span className="text-[var(--text-muted)] text-xs">+</span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

interface Section {
  title: string;
  items: { action: string; keys: string[] }[];
}

const sections: Section[] = [
  {
    title: 'Навигация',
    items: [
      { action: 'Следующий диалог', keys: ['J'] },
      { action: 'Предыдущий диалог', keys: ['K'] },
      { action: 'Глобальный поиск', keys: ['Ctrl', 'K'] },
      { action: 'Закрыть поиск / модал', keys: ['Escape'] },
    ],
  },
  {
    title: 'Диалоги',
    items: [
      { action: 'Взять в работу', keys: ['Пробел'] },
      { action: 'Закрыть диалог', keys: ['Ctrl', 'Enter'] },
      { action: 'Поиск в чате', keys: ['Ctrl', 'F'] },
      { action: 'Отменить последнее действие', keys: ['Ctrl', 'Z'] },
    ],
  },
  {
    title: 'Сообщения',
    items: [
      { action: 'Отправить сообщение', keys: ['Enter'] },
      { action: 'Новая строка', keys: ['Shift', 'Enter'] },
      { action: 'Открыть шаблоны', keys: ['/'] },
    ],
  },
  {
    title: 'Интерфейс',
    items: [
      { action: 'Жирный текст', keys: ['Ctrl', 'B'] },
      { action: 'Курсив', keys: ['Ctrl', 'I'] },
    ],
  },
];

export default function HotkeysPage() {
  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg-primary)]">
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[var(--accent)]/10">
            <Keyboard size={20} className="text-[var(--accent)]" />
          </div>
          <div>
            <h1 className="text-[var(--text-primary)] text-xl font-bold">Горячие клавиши</h1>
            <p className="text-[var(--text-muted)] text-sm">Быстрые команды для работы в системе</p>
          </div>
        </div>

        {/* Sections */}
        {sections.map(section => (
          <div key={section.title} className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5">
            <h2 className="text-[var(--text-primary)] font-semibold text-sm mb-3">{section.title}</h2>
            <div>
              {section.items.map(item => (
                <KbdRow key={item.action} action={item.action} keys={item.keys} />
              ))}
            </div>
          </div>
        ))}

        {/* Tip */}
        <div className="bg-[var(--accent)]/5 border border-[var(--accent)]/20 rounded-xl p-4">
          <p className="text-[var(--text-secondary)] text-sm">
            <span className="text-[var(--accent)] font-medium">Совет:</span> Горячие клавиши работают только когда фокус не находится в текстовом поле.
          </p>
        </div>
      </div>
    </div>
  );
}
