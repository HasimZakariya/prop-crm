import { useState } from 'react';
import { Shield, Clock, Star, MessageSquare, Edit3, Save, X, Lock, Volume2, BellOff } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { currentAgent } from '../data/mockData';
import { toastSuccess, toastInfo } from '../components/ui/Toast';

export default function ProfilePage() {
  const { soundEnabled, dndMode, toggleSound, toggleDnd } = useAppStore();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentAgent.name);
  const [email, setEmail] = useState(currentAgent.email);
  const [color, setColor] = useState(currentAgent.color);

  const handleSave = () => {
    setIsEditing(false);
    toastSuccess('Профиль обновлён');
  };

  const handleCancel = () => {
    setName(currentAgent.name);
    setEmail(currentAgent.email);
    setColor(currentAgent.color);
    setIsEditing(false);
  };

  const roleLabel: Record<string, string> = {
    admin: 'Администратор',
    supervisor: 'Супервизор',
    agent: 'Агент',
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg-primary)]">
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[var(--text-primary)] text-xl font-bold">Мой профиль</h1>
            <p className="text-[var(--text-muted)] text-sm">Информация и настройки аккаунта</p>
          </div>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors"
            >
              <Edit3 size={14} />
              Редактировать
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={handleCancel}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] text-[var(--text-secondary)] text-sm hover:bg-[var(--bg-tertiary)] transition-colors"
              >
                <X size={14} />
                Отмена
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors"
              >
                <Save size={14} />
                Сохранить
              </button>
            </div>
          )}
        </div>

        {/* Avatar + Info */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-6">
          <div className="flex items-start gap-5">
            <div className="flex flex-col items-center gap-2">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white flex-shrink-0"
                style={{ background: `linear-gradient(135deg, ${color}, ${color}99)` }}
              >
                {currentAgent.initials}
              </div>
              {isEditing && (
                <div className="flex flex-col items-center gap-1">
                  <label className="text-[var(--text-muted)] text-xs">Цвет</label>
                  <input
                    type="color"
                    value={color}
                    onChange={e => setColor(e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer border border-[var(--border)] bg-transparent"
                  />
                </div>
              )}
            </div>
            <div className="flex-1 space-y-3">
              {isEditing ? (
                <>
                  <div>
                    <label className="text-[var(--text-muted)] text-xs mb-1 block">Имя</label>
                    <input
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg px-3 py-2 text-[var(--text-primary)] text-sm outline-none focus:border-[var(--accent)] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-[var(--text-muted)] text-xs mb-1 block">Email</label>
                    <input
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg px-3 py-2 text-[var(--text-primary)] text-sm outline-none focus:border-[var(--accent)] transition-colors"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <p className="text-[var(--text-primary)] text-lg font-bold">{name}</p>
                    <p className="text-[var(--text-muted)] text-sm">{email}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
                      <Shield size={14} className="text-[var(--accent)]" />
                      {roleLabel[currentAgent.role] ?? currentAgent.role}
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
                      <Clock size={14} />
                      {currentAgent.shiftStart}–{currentAgent.shiftEnd}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5">
          <h2 className="text-[var(--text-primary)] font-semibold text-sm mb-4">Статистика</h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-yellow-400 mb-1">
                <Star size={16} />
                <span className="text-xl font-bold text-[var(--text-primary)]">{currentAgent.csatScore ?? '—'}</span>
              </div>
              <p className="text-[var(--text-muted)] text-xs">CSAT оценка</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-green-400 mb-1">
                <MessageSquare size={16} />
                <span className="text-xl font-bold text-[var(--text-primary)]">{currentAgent.totalClosed ?? '—'}</span>
              </div>
              <p className="text-[var(--text-muted)] text-xs">Закрыто диалогов</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-blue-400 mb-1">
                <Clock size={16} />
                <span className="text-xl font-bold text-[var(--text-primary)]">{currentAgent.avgResponseTime ?? '—'}</span>
              </div>
              <p className="text-[var(--text-muted)] text-xs">Ср. время ответа (мин)</p>
            </div>
          </div>
        </div>

        {/* Settings */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5">
          <h2 className="text-[var(--text-primary)] font-semibold text-sm mb-4">Мои настройки</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Volume2 size={16} className="text-[var(--text-muted)]" />
                <div>
                  <p className="text-[var(--text-primary)] text-sm">Звуки уведомлений</p>
                  <p className="text-[var(--text-muted)] text-xs">Воспроизводить звук при новых сообщениях</p>
                </div>
              </div>
              <button
                onClick={toggleSound}
                className={`relative w-11 h-6 rounded-full transition-colors ${soundEnabled ? 'bg-[var(--accent)]' : 'bg-[var(--bg-tertiary)]'}`}
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${soundEnabled ? 'translate-x-5.5' : 'translate-x-0.5'}`}
                  style={{ transform: soundEnabled ? 'translateX(22px)' : 'translateX(2px)' }}
                />
              </button>
            </div>
            <div className="h-px bg-[var(--border)]" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BellOff size={16} className="text-[var(--text-muted)]" />
                <div>
                  <p className="text-[var(--text-primary)] text-sm">Режим "Не беспокоить"</p>
                  <p className="text-[var(--text-muted)] text-xs">Отключить все уведомления</p>
                </div>
              </div>
              <button
                onClick={toggleDnd}
                className={`relative w-11 h-6 rounded-full transition-colors ${dndMode ? 'bg-[var(--accent)]' : 'bg-[var(--bg-tertiary)]'}`}
              >
                <span
                  className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
                  style={{ transform: dndMode ? 'translateX(22px)' : 'translateX(2px)' }}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Change password */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5">
          <h2 className="text-[var(--text-primary)] font-semibold text-sm mb-4">Безопасность</h2>
          <button
            onClick={() => toastInfo('Функция в полной версии')}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] text-[var(--text-secondary)] text-sm hover:bg-[var(--bg-tertiary)] transition-colors"
          >
            <Lock size={14} />
            Изменить пароль
          </button>
        </div>
      </div>
    </div>
  );
}
