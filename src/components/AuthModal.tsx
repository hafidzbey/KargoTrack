import React, { useEffect, useState } from 'react';
import { Lock, Mail, ShieldCheck, User, X } from 'lucide-react';
import { api, setAuthToken } from '../lib/api';
import type { AuthUser } from '../types';
import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_USER } from '../lib/demoData';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (user: AuthUser) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ open, onClose, onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [hasUsers, setHasUsers] = useState(true);
  const [storageMode, setStorageMode] = useState<'postgres' | 'memory'>('postgres');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [title, setTitle] = useState('Founder of JalurKargo');
  const [organization, setOrganization] = useState('JalurKargo.id');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    api
      .authStatus()
      .then((res) => {
        setHasUsers(res.hasUsers);
        setStorageMode(res.storage);
        if (!res.hasUsers) {
          setMode('register');
        }
      })
      .catch(() => {});
  }, [open]);

  if (!open) return null;

  const loginAsDemo = () => {
    // Frontend-only demo: no backend token issued.
    setAuthToken(null);
    onAuthenticated(DEMO_USER);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login' && email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
      loginAsDemo();
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res =
        mode === 'register'
          ? await api.register({ name, email, password, title, organization })
          : await api.login({ email, password });

      setAuthToken(res.token);
      onAuthenticated(res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-[var(--m3-surface)] dark:bg-[#121418] border border-[var(--m3-outline-variant)] dark:border-white/10 shadow-2xl p-6 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute right-4 top-4 w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-[var(--m3-surface-container-low)] dark:hover:bg-white/5 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-xl bg-[var(--m3-primary)] text-[var(--m3-on-primary)] flex items-center justify-center font-extrabold text-sm">
            JK
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
              {mode === 'register' ? 'Create Fleet Account' : 'Sign In to JalurKargo'}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {storageMode === 'postgres'
                ? 'PostgreSQL + Drizzle authenticated session'
                : 'Workspace session (set DB_HOST, DB_USER, DB_PASSWORD in Secrets for PostgreSQL)'}
            </p>
          </div>
        </div>

        {!hasUsers && (
          <div className="mb-4 px-3 py-2.5 rounded-xl bg-[var(--m3-primary-container)] border border-[var(--m3-primary-container)] text-xs text-[var(--m3-primary)] dark:text-[var(--m3-inverse-primary)] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>No users registered yet. Create the first founder/admin account below.</span>
          </div>
        )}

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--m3-surface-container-low)] dark:bg-[#1A1D22] mb-4">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-[var(--m3-surface)] dark:bg-[#262A32] text-zinc-900 dark:text-white shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-[var(--m3-surface)] dark:bg-[#262A32] text-zinc-900 dark:text-white shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-500">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sohan Talukder"
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-[var(--m3-surface-container-low)] dark:bg-[#1A1D22] border border-[var(--m3-outline-variant)] dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[var(--m3-primary)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    Role / Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--m3-surface-container-low)] dark:bg-[#1A1D22] border border-[var(--m3-outline-variant)] dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[var(--m3-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    Organization
                  </label>
                  <input
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--m3-surface-container-low)] dark:bg-[#1A1D22] border border-[var(--m3-outline-variant)] dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[var(--m3-primary)]"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Work Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ops@jalurkargo.id"
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-[var(--m3-surface-container-low)] dark:bg-[#1A1D22] border border-[var(--m3-outline-variant)] dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[var(--m3-primary)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-[var(--m3-surface-container-low)] dark:bg-[#1A1D22] border border-[var(--m3-outline-variant)] dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[var(--m3-primary)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[var(--m3-primary)] hover:bg-[var(--m3-primary-container)] disabled:opacity-60 text-[var(--m3-on-primary)] font-semibold text-sm transition-colors cursor-pointer"
          >
            {loading
              ? 'Authenticating...'
              : mode === 'register'
                ? 'Create Account & Sign In'
                : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 px-3 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-xs text-emerald-700 dark:text-emerald-200 space-y-2">
          <div>
            Demo account: demo@kargotrack.local / demo1234
            <span className="block opacity-80">One click, no registration — explores with labeled sample shipments.</span>
          </div>
          <button
            type="button"
            onClick={loginAsDemo}
            className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs cursor-pointer"
          >
            Log in as Demo
          </button>
        </div>
      </div>
    </div>
  );
};
