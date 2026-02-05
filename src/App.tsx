import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect, Component } from 'react';
import type { ReactNode } from 'react';
import { useAppStore } from './store/useAppStore';
import { useBackend } from './hooks/useBackend';

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div className="flex items-center justify-center h-screen bg-[var(--bg-primary)]">
          <div className="text-center p-8 max-w-md">
            <p className="text-4xl mb-4">⚠️</p>
            <p className="text-[var(--text-primary)] font-semibold mb-2">Что-то пошло не так</p>
            <p className="text-[var(--text-muted)] text-sm mb-4">{(this.state.error as Error).message}</p>
            <button onClick={() => window.location.reload()}
              className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg text-sm hover:bg-[var(--accent-hover)] transition-colors">
              Перезагрузить
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
import Header from './components/layout/Header';
import GlobalSearch from './components/ui/GlobalSearch';
import { ToastContainer } from './components/ui/Toast';
import InboxPage from './pages/InboxPage';
import DashboardPage from './pages/DashboardPage';
import ClientsPage from './pages/ClientsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import HistoryPage from './pages/HistoryPage';
import LoginPage from './pages/LoginPage';
import OnboardingPage from './pages/OnboardingPage';
import './index.css';

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">
      <Header />
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {children}
      </div>
    </div>
  );
}

export default function App() {
  const { theme, zoom } = useAppStore();
  useBackend();

  // Apply theme to document
  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
  }, [theme]);

  // Apply zoom to document
  useEffect(() => {
    document.documentElement.style.fontSize = zoom === 125 ? '17.5px' : zoom === 150 ? '21px' : '14px';
  }, [zoom]);

  // Hide any aria-live regions injected by libraries (dnd-kit, etc.)
  useEffect(() => {
    const hide = () => {
      document.querySelectorAll<HTMLElement>('[aria-live],[role="status"],[role="log"]').forEach(el => {
        el.style.cssText = 'position:fixed!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;opacity:0!important;pointer-events:none!important';
      });
    };
    hide();
    const observer = new MutationObserver(hide);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return (
    <ErrorBoundary>
    <BrowserRouter>
      <GlobalSearch />
      <ToastContainer />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/" element={<AppLayout><InboxPage /></AppLayout>} />
        <Route path="/dashboard" element={<AppLayout><DashboardPage /></AppLayout>} />
        <Route path="/clients" element={<AppLayout><ClientsPage /></AppLayout>} />
        <Route path="/analytics" element={<AppLayout><AnalyticsPage /></AppLayout>} />
        <Route path="/settings/*" element={<AppLayout><SettingsPage /></AppLayout>} />
        <Route path="/history" element={<AppLayout><HistoryPage /></AppLayout>} />
        <Route path="*" element={
          <div className="flex items-center justify-center h-screen bg-[var(--bg-primary)]">
            <div className="text-center">
              <p className="text-6xl font-bold text-[var(--text-muted)] mb-4">404</p>
              <p className="text-[var(--text-secondary)] text-sm mb-4">Страница не найдена</p>
              <a href="/" className="text-[var(--accent)] text-sm hover:underline">← Вернуться в Inbox</a>
            </div>
          </div>
        } />
      </Routes>
    </BrowserRouter>
    </ErrorBoundary>
  );
}
