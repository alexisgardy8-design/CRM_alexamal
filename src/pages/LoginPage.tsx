import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '@/context/AuthContext';

export default function LoginPage() {
  const { login } = useAuthContext();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setPending(true);
    try {
      await login(email, password);
      navigate('/', { replace: true });
    } catch {
      setError('Identifiants incorrects');
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: 'var(--bg)' }}
    >
      <div
        className="w-full max-w-sm rounded-[10px] p-8"
        style={{
          background: 'var(--bg2)',
          border: '1px solid var(--brd)',
        }}
      >
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 mb-1">
            <div
              className="w-7 h-7 rounded-[6px] flex items-center justify-center"
              style={{ background: 'var(--brand)' }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="2" y="2" width="4" height="4" rx="1" fill="white" />
                <rect x="8" y="2" width="4" height="4" rx="1" fill="white" opacity="0.6" />
                <rect x="2" y="8" width="4" height="4" rx="1" fill="white" opacity="0.6" />
                <rect x="8" y="8" width="4" height="4" rx="1" fill="white" opacity="0.3" />
              </svg>
            </div>
            <span
              className="text-[15px] font-semibold"
              style={{ color: 'var(--tx)', letterSpacing: '-0.3px' }}
            >
              Responsage CRM
            </span>
          </div>
          <p className="text-[13px] mt-3" style={{ color: 'var(--tx2)' }}>
            Connectez-vous pour accéder à votre espace.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="email"
              className="text-[12px] font-medium"
              style={{ color: 'var(--tx2)' }}
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              placeholder="vous@responsage.fr"
              className="w-full rounded-[8px] px-3 py-2 text-[13px] font-mono outline-none transition-all"
              style={{
                background: 'var(--bg3)',
                border: '1px solid var(--brd)',
                color: 'var(--tx)',
              }}
              onFocus={e => (e.currentTarget.style.borderColor = 'var(--brand)')}
              onBlur={e => (e.currentTarget.style.borderColor = 'var(--brd)')}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="password"
              className="text-[12px] font-medium"
              style={{ color: 'var(--tx2)' }}
            >
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full rounded-[8px] px-3 py-2 text-[13px] font-mono outline-none transition-all"
              style={{
                background: 'var(--bg3)',
                border: '1px solid var(--brd)',
                color: 'var(--tx)',
              }}
              onFocus={e => (e.currentTarget.style.borderColor = 'var(--brand)')}
              onBlur={e => (e.currentTarget.style.borderColor = 'var(--brd)')}
            />
          </div>

          {error && (
            <p
              className="text-[12px] font-mono px-3 py-2 rounded-[6px]"
              style={{
                background: 'color-mix(in srgb, var(--c-red) 10%, transparent)',
                color: 'var(--c-red)',
                border: '1px solid color-mix(in srgb, var(--c-red) 20%, transparent)',
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-[8px] py-2 text-[13px] font-medium transition-all mt-1"
            style={{
              background: pending
                ? 'color-mix(in srgb, var(--brand) 70%, transparent)'
                : 'var(--brand)',
              color: '#ffffff',
              cursor: pending ? 'not-allowed' : 'pointer',
            }}
          >
            {pending ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  );
}
