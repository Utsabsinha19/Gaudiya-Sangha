import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, AlertCircle } from 'lucide-react';
import { GoldenLotusEmblem } from '../components/Motifs';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || 'Authentication failed.');
        setLoading(false);
        return;
      }
      navigate('/admin-portal');
    } catch {
      setError('Unable to reach authentication service.');
      setLoading(false);
    }
  };

  return (
    <main className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <div
        className="rounded-2xl border p-7 sm:p-8 shadow-md"
        style={{
          backgroundColor: 'var(--bg-card-elevated)',
          borderColor: 'var(--brand-gold-hairline)',
        }}
      >
        <div className="text-center mb-6">
          <GoldenLotusEmblem className="w-12 h-12 mx-auto" />
          <h1 className="mt-3 font-serif-display text-3xl font-semibold text-[#16264C]">
            Trust &amp; Branch Admin Login
          </h1>
          <p className="mt-1 text-xs text-[#5E5852]">
            Secured by PBKDF2-SHA256 &amp; HttpOnly HMAC Session Cookies
          </p>
        </div>

        {error && (
          <div
            className="mb-4 p-3 rounded-lg text-xs flex items-center gap-2"
            style={{
              backgroundColor: 'var(--brand-lotus-tint)',
              color: 'var(--brand-lotus-text)',
            }}
            role="alert"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5E5852] mb-1.5">
              Official Trust Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@gaudiyasangha.org"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5E5852] mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-2 transition-opacity disabled:opacity-80"
            style={{ backgroundColor: 'var(--brand-indigo)' }}
          >
            <Lock className="w-4 h-4 text-[#B88B3A]" />
            {loading ? 'Verifying Credentials...' : 'Sign In to Sangha Portal'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t text-center text-xs text-[#5E5852] flex items-center justify-center gap-1.5" style={{ borderColor: 'var(--brand-gold-hairline)' }}>
          <ShieldCheck className="w-4 h-4 text-[#B88B3A]" />
          <span>22-Branch CMS also available at /admin/</span>
        </div>
      </div>
    </main>
  );
};
