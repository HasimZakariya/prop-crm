import { useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import Sidebar from '../components/layout/Sidebar';
import ChatWindow from '../components/inbox/ChatWindow';
import ClientPanel from '../components/inbox/ClientPanel';
import { MessageSquare, ChevronRight } from 'lucide-react';

export default function InboxPage() {
  const { selectedId, rightPanelCollapsed, setRightPanelCollapsed, zoom, isFullscreen } = useAppStore();

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const store = useAppStore.getState();
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); store.undo(); }
      if (e.key === 'Escape') { store.setSearchOpen(false); }
      const active = document.activeElement;
      const inInput = active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement;
      if (e.key === 'j' && !e.ctrlKey && !e.metaKey && !inInput) {
        const { conversations, selectedId } = store;
        const idx = conversations.findIndex(c => c.id === selectedId);
        if (idx !== -1 && idx < conversations.length - 1) store.selectConversation(conversations[idx + 1].id);
      }
      if (e.key === 'k' && !e.ctrlKey && !e.metaKey && !inInput) {
        const { conversations, selectedId } = store;
        const idx = conversations.findIndex(c => c.id === selectedId);
        if (idx > 0) store.selectConversation(conversations[idx - 1].id);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const zoomClass = zoom === 125 ? 'zoom-125' : zoom === 150 ? 'zoom-150' : 'zoom-100';

  return (
    <div className={`flex flex-1 min-h-0 overflow-hidden ${isFullscreen ? 'fixed inset-0 z-50 bg-[var(--bg-primary)]' : ''} ${zoomClass}`}>
      <Sidebar />

      {selectedId ? (
        <>
          <div className="flex-1 relative flex min-w-0">
            <ChatWindow />
          </div>

          {!rightPanelCollapsed ? (
            <ClientPanel />
          ) : (
            <button onClick={() => setRightPanelCollapsed(false)}
              className="w-6 flex-shrink-0 bg-[var(--bg-secondary)] border-l border-[var(--border)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors">
              <ChevronRight size={14} />
            </button>
          )}
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-[var(--bg-primary)]">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center mx-auto mb-4">
              <MessageSquare size={28} className="text-[var(--text-muted)]" />
            </div>
            <p className="text-[var(--text-secondary)] text-sm font-medium">Выберите диалог</p>
            <p className="text-[var(--text-muted)] text-xs mt-1">Нажмите J/K для навигации</p>
            <div className="flex items-center justify-center gap-3 mt-4 text-xs text-[var(--text-muted)]">
              <span><kbd className="border border-[var(--border)] rounded px-1.5 py-0.5">J</kbd> вниз</span>
              <span><kbd className="border border-[var(--border)] rounded px-1.5 py-0.5">K</kbd> вверх</span>
              <span><kbd className="border border-[var(--border)] rounded px-1.5 py-0.5">⌘Z</kbd> отмена</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
