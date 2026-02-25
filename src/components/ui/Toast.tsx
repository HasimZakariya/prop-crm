import { useEffect, useState } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  body?: string;
}

let _addToast: ((t: Omit<ToastItem, 'id'>) => void) | null = null;

export function toast(type: ToastType, title: string, body?: string) {
  _addToast?.({ type, title, body });
}
export const toastSuccess = (title: string, body?: string) => toast('success', title, body);
export const toastError = (title: string, body?: string) => toast('error', title, body);
export const toastInfo = (title: string, body?: string) => toast('info', title, body);

const icons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle size={16} className="text-green-400" />,
  error: <AlertCircle size={16} className="text-red-400" />,
  info: <Info size={16} className="text-blue-400" />,
  warning: <AlertCircle size={16} className="text-yellow-400" />,
};

function ToastCard({ item, onRemove }: { item: ToastItem; onRemove: () => void }) {
  useEffect(() => {
    const t = setTimeout(onRemove, 3500);
    return () => clearTimeout(t);
  }, [onRemove]);

  return (
    <div className="animate-slide-up flex items-start gap-3 px-4 py-3 rounded-xl shadow-xl border border-[var(--border)] bg-[var(--bg-card)] max-w-xs min-w-[260px]">
      <div className="flex-shrink-0 mt-0.5">{icons[item.type]}</div>
      <div className="flex-1 min-w-0">
        <p className="text-[var(--text-primary)] text-sm font-medium">{item.title}</p>
        {item.body && <p className="text-[var(--text-secondary)] text-xs mt-0.5">{item.body}</p>}
      </div>
      <button onClick={onRemove} className="flex-shrink-0 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors">
        <X size={14} />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    _addToast = (t) => {
      setToasts(prev => [...prev, { ...t, id: `toast_${Date.now()}` }]);
    };
    return () => { _addToast = null; };
  }, []);

  const remove = (id: string) => setToasts(prev => prev.filter(t => t.id !== id));

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className="pointer-events-auto">
          <ToastCard item={t} onRemove={() => remove(t.id)} />
        </div>
      ))}
    </div>
  );
}
