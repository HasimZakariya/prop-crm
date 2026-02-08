import { useEffect, useState, memo } from 'react';
import { Bell, Settings, Search, Sun, Moon, Volume2, VolumeX, Maximize2, Minimize2, ZoomIn, ZoomOut } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { currentAgent } from '../../data/mockData';
import { Link, useLocation } from 'react-router-dom';
import NotificationsCenter from './NotificationsCenter';

const Clock = memo(function Clock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="hidden lg:flex flex-col items-end">
      <span className="text-[var(--text-secondary)] text-sm font-mono font-medium leading-tight">
        {time.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </span>
      <span className="text-[var(--text-muted)] text-xs leading-tight">
        {time.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
      </span>
    </div>
  );
});

function SystemStatus() {
  return (
    <div className="hidden lg:flex items-center gap-2 text-sm text-green-400 bg-green-400/10 px-3 py-1.5 rounded-lg" data-tooltip="Все системы работают">
      <span className="w-2 h-2 rounded-full bg-green-400 pulse-new flex-shrink-0" />
      <span className="font-medium">Системы OK</span>
    </div>
  );
}

const navItems = [
  { path: '/', label: 'Inbox' },
  { path: '/dashboard', label: 'Дашборд' },
  { path: '/clients', label: 'Клиенты' },
  { path: '/analytics', label: 'Аналитика' },
  { path: '/history', label: 'История' },
  { path: '/team', label: 'Команда' },
  { path: '/queue', label: 'Очередь' },
  { path: '/funnel', label: 'Воронка' },
];

export default function Header() {
  const {
    theme, toggleTheme, zoom, setZoom,
    notifications, setNotificationsOpen, notificationsOpen,
    soundEnabled, toggleSound, isFullscreen, setFullscreen,
    conversations, setSearchOpen
  } = useAppStore();

  const location = useLocation();
  const unreadNotifs = notifications.filter(n => !n.read).length;
  const activeCount = conversations.filter(c => c.status === 'active').length;

  // Favicon badge
  useEffect(() => {
    const unread = conversations.reduce((s, c) => s + c.unreadCount, 0);
    const canvas = document.createElement('canvas');
    canvas.width = 32; canvas.height = 32;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#6366f1';
    ctx.roundRect(0, 0, 32, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('P', 16, 17);
    if (unread > 0) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(24, 8, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText(unread > 99 ? '99+' : String(unread), 24, 9);
    }
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (link) link.href = canvas.toDataURL();
  }, [conversations]);

  return (
    <header className="h-16 bg-[var(--bg-secondary)] border-b border-[var(--border)] flex items-center px-5 gap-4 flex-shrink-0 z-40 relative">
      <div className="theme-bar" />

      {/* Logo */}
      <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 hover:opacity-80 transition-opacity">
        <div className="w-8 h-8 rounded-lg bg-[var(--accent)] flex items-center justify-center flex-shrink-0">
          <span className="text-white font-bold text-sm">P</span>
        </div>
        <span className="text-[var(--text-primary)] font-bold text-base tracking-wide">PROP CRM</span>
      </Link>

      <div className="w-px h-6 bg-[var(--border)] flex-shrink-0" />

      {/* Nav */}
      <nav className="hidden md:flex items-center gap-1">
        {navItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={`text-sm px-3.5 py-2 rounded-lg transition-colors font-medium ${
              location.pathname === item.path
                ? 'bg-[var(--accent)] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="flex-1" />

      {/* Active dialogs */}
      <div className="hidden lg:flex items-center gap-2 text-sm text-[var(--text-secondary)] bg-[var(--bg-tertiary)] px-3 py-1.5 rounded-lg border border-[var(--border)]">
        <span className="w-2 h-2 rounded-full bg-green-400 flex-shrink-0" />
        <span className="font-medium">{activeCount} активных</span>
      </div>

      <SystemStatus />
      <Clock />

      {/* Search */}
      <button
        onClick={() => setSearchOpen(true)}
        data-tooltip="Поиск (Ctrl+K)"
        className="flex items-center gap-2 text-sm text-[var(--text-secondary)] bg-[var(--bg-tertiary)] px-3.5 py-2 rounded-lg hover:text-[var(--text-primary)] transition-colors border border-[var(--border)] hover:border-[var(--accent)] group"
      >
        <Search size={16} className="flex-shrink-0" />
        <span className="hidden lg:block">Поиск</span>
        <kbd className="hidden lg:block text-xs border border-[var(--border)] rounded px-1.5 py-0.5 text-[var(--text-muted)] group-hover:border-[var(--accent)] transition-colors">⌘K</kbd>
      </button>

      {/* Zoom */}
      <div className="hidden xl:flex items-center gap-1 text-[var(--text-muted)] bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border)] px-1">
        <button onClick={() => setZoom(Math.max(100, zoom - 25))} data-tooltip="Уменьшить" className="p-1.5 hover:text-[var(--text-secondary)] transition-colors rounded"><ZoomOut size={16} /></button>
        <span className="text-sm text-[var(--text-secondary)] w-10 text-center font-medium">{zoom}%</span>
        <button onClick={() => setZoom(Math.min(150, zoom + 25))} data-tooltip="Увеличить" className="p-1.5 hover:text-[var(--text-secondary)] transition-colors rounded"><ZoomIn size={16} /></button>
      </div>

      {/* Icon buttons group */}
      <div className="flex items-center gap-1">
        {/* Sound */}
        <button onClick={toggleSound} data-tooltip={soundEnabled ? 'Выключить звук' : 'Включить звук'}
          className="p-2 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors rounded-lg hover:bg-[var(--bg-tertiary)]">
          {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>

        {/* Theme */}
        <button onClick={toggleTheme} data-tooltip={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
          className="p-2 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors rounded-lg hover:bg-[var(--bg-tertiary)]">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Fullscreen */}
        <button onClick={() => setFullscreen(!isFullscreen)} data-tooltip="Полный экран"
          className="hidden lg:block p-2 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors rounded-lg hover:bg-[var(--bg-tertiary)]">
          {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button onClick={() => setNotificationsOpen(!notificationsOpen)}
            data-tooltip="Уведомления"
            className="p-2 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors rounded-lg hover:bg-[var(--bg-tertiary)] relative">
            <Bell size={18} />
            {unreadNotifs > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-[var(--accent)] text-white text-xs rounded-full flex items-center justify-center font-bold">
                {unreadNotifs}
              </span>
            )}
          </button>
          {notificationsOpen && <NotificationsCenter />}
        </div>

        {/* Settings */}
        <Link to="/settings" data-tooltip="Настройки"
          className="p-2 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors rounded-lg hover:bg-[var(--bg-tertiary)]">
          <Settings size={18} />
        </Link>
      </div>

      {/* Agent */}
      <div className="flex items-center pl-3 border-l border-[var(--border)]">
        <Link to="/settings" className="group relative flex items-center gap-2.5">
          <div className="relative">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${currentAgent.color}, ${currentAgent.color}99)` }}>
              {currentAgent.initials}
            </div>
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-[var(--bg-secondary)]" />
          </div>
          <div className="hidden lg:block">
            <div className="text-sm text-[var(--text-primary)] leading-tight font-semibold">{currentAgent.name}</div>
            <div className="text-xs text-[var(--text-muted)] leading-tight">{currentAgent.shiftStart}–{currentAgent.shiftEnd}</div>
          </div>

          {/* Hover card */}
          <div className="absolute right-0 top-full mt-2 w-56 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-xl p-4 hidden group-hover:block z-50 animate-fade-in">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-white"
                style={{ background: `linear-gradient(135deg, ${currentAgent.color}, ${currentAgent.color}99)` }}>
                {currentAgent.initials}
              </div>
              <div>
                <p className="text-[var(--text-primary)] text-sm font-semibold">{currentAgent.name}</p>
                <p className="text-[var(--text-muted)] text-xs">{currentAgent.role}</p>
              </div>
            </div>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Смена</span>
                <span className="text-[var(--text-secondary)] font-medium">{currentAgent.shiftStart}–{currentAgent.shiftEnd}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Закрыто</span>
                <span className="text-[var(--text-secondary)] font-medium">{currentAgent.totalClosed}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">CSAT</span>
                <span className="text-green-400 font-medium">★ {currentAgent.csatScore}</span>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </header>
  );
}
