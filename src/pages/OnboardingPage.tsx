import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Users, MessageSquare, Tag, Settings } from 'lucide-react';

const steps = [
  { id: 'company', icon: <Settings size={20} />, title: 'Настройка компании', desc: 'Название, логотип, часовой пояс' },
  { id: 'telegram', icon: <MessageSquare size={20} />, title: 'Подключить Telegram', desc: 'Настройка через MTProto API' },
  { id: 'instagram', icon: <MessageSquare size={20} />, title: 'Подключить Instagram', desc: 'Meta Business API' },
  { id: 'whatsapp', icon: <MessageSquare size={20} />, title: 'Подключить WhatsApp', desc: 'WhatsApp Cloud API' },
  { id: 'agents', icon: <Users size={20} />, title: 'Создать агентов', desc: 'Добавить команду поддержки' },
  { id: 'templates', icon: <Tag size={20} />, title: 'Настроить шаблоны', desc: 'Быстрые ответы для агентов' },
];

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const navigate = useNavigate();

  const handleComplete = (idx: number) => {
    setCompleted(s => new Set([...s, idx]));
    if (idx < steps.length - 1) setCurrentStep(idx + 1);
  };

  const progress = Math.round((completed.size / steps.length) * 100);

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg-primary)] flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[var(--accent)] mb-4">
            <span className="text-white font-bold text-xl">P</span>
          </div>
          <h1 className="text-[var(--text-primary)] text-2xl font-bold">Добро пожаловать в PROP CRM!</h1>
          <p className="text-[var(--text-muted)] text-sm mt-1">Настройте систему за несколько шагов</p>
        </div>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-[var(--text-muted)] mb-2">
            <span>Прогресс настройки</span>
            <span>{completed.size}/{steps.length} шагов</span>
          </div>
          <div className="h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
            <div className="h-full bg-[var(--accent)] rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-2 mb-6">
          {steps.map((step, idx) => {
            const isCompleted = completed.has(idx);
            const isActive = idx === currentStep;
            return (
              <div key={step.id}
                className={`bg-[var(--bg-card)] border rounded-xl p-4 transition-all ${
                  isActive ? 'border-[var(--accent)] shadow-lg shadow-[var(--accent)]/10' :
                  isCompleted ? 'border-green-900/50 opacity-70' : 'border-[var(--border)]'
                }`}>
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isCompleted ? 'bg-green-900/40 text-green-400' :
                    isActive ? 'bg-[var(--accent)]/20 text-[var(--accent)]' : 'bg-[var(--bg-tertiary)] text-[var(--text-muted)]'
                  }`}>
                    {isCompleted ? <Check size={18} /> : step.icon}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${isCompleted ? 'text-green-400' : isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}>
                      {step.title}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">{step.desc}</p>
                  </div>
                  {isActive && !isCompleted && (
                    <button onClick={() => handleComplete(idx)}
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-[var(--accent)] text-white rounded-lg hover:bg-[var(--accent-hover)] transition-colors">
                      Настроить <ChevronRight size={12} />
                    </button>
                  )}
                  {isCompleted && <Check size={16} className="text-green-400" />}
                </div>

                {/* Step details */}
                {isActive && step.id === 'telegram' && (
                  <div className="mt-3 bg-[var(--bg-tertiary)] rounded-lg p-3">
                    <p className="text-xs text-[var(--text-secondary)] mb-2">Шаги подключения Telegram:</p>
                    <ol className="text-xs text-[var(--text-muted)] space-y-1 list-decimal list-inside">
                      <li>Получите API ID и Hash на my.telegram.org</li>
                      <li>Введите номер телефона аккаунта поддержки</li>
                      <li>Введите код подтверждения из Telegram</li>
                      <li>Укажите пароль 2FA если включён</li>
                    </ol>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {completed.size === steps.length ? (
          <button onClick={() => navigate('/')} className="w-full bg-green-600 hover:bg-green-700 text-white text-sm font-medium py-3 rounded-xl transition-colors">
            🎉 Начать работу!
          </button>
        ) : (
          <button onClick={() => navigate('/')} className="w-full bg-[var(--bg-tertiary)] text-[var(--text-muted)] text-sm py-2.5 rounded-xl hover:bg-[var(--border)] transition-colors">
            Пропустить настройку, войти сразу
          </button>
        )}
      </div>
    </div>
  );
}
