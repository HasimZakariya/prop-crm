import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, User } from 'lucide-react';
import { authApi } from '../services/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const mountedRef = useRef(true);
  useEffect(() => { mountedRef.current = true; return () => { mountedRef.current = false; }; }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await authApi.login(email, password);
      localStorage.setItem('access_token', data.access_token);
      if (mountedRef.current) navigate('/');
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : 'Неверный email или пароль');
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[var(--accent)] mb-4">
            <span className="text-white font-bold text-xl">P</span>
          </div>
          <h1 className="text-[var(--text-primary)] text-2xl font-bold">PROP CRM</h1>
          <p className="text-[var(--text-muted)] text-sm mt-1">Войдите в систему поддержки</p>
        </div>

        <form onSubmit={handleLogin} className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 space-y-4">
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1.5">Email</label>
            <div className="relative">
              <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="agent@prop.com"
                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] text-[var(--text-primary)] text-sm pl-9 pr-3 py-2.5 rounded-xl outline-none focus:ring-1 focus:ring-[var(--accent)] placeholder:text-[var(--text-muted)]" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1.5">Пароль</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••"
                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] text-[var(--text-primary)] text-sm pl-9 pr-9 py-2.5 rounded-xl outline-none focus:ring-1 focus:ring-[var(--accent)] placeholder:text-[var(--text-muted)]" />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
                {show ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <button type="submit" disabled={loading || !email || !password}
            className="w-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-50 text-white text-sm font-medium py-2.5 rounded-xl transition-colors">
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>

        <p className="text-center text-xs text-[var(--text-muted)] mt-4">
          Демо: agent@prop.com / 123456
        </p>

        {/* Roles */}
        <div className="mt-4 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-3 space-y-1">
          <p className="text-xs text-[var(--text-muted)] font-medium mb-2">Роли в системе</p>
          {[['admin', 'Администратор', 'Полный доступ'], ['supervisor', 'Супервизор', 'Все диалоги + аналитика'], ['agent', 'Агент', 'Свои диалоги + ответы']].map(([role, label, desc]) => (
            <div key={role} className="flex items-center gap-2">
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-tertiary)] text-[var(--text-muted)]">{label}</span>
              <span className="text-[10px] text-[var(--text-muted)]">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
