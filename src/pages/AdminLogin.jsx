import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, LockKeyhole, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminLogin() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (token) return <Navigate to="/admin" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(location.state?.from?.pathname ?? '/admin', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message ?? 'Could not sign in. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-5 py-16">
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-line bg-panel/70 p-6 sm:p-8">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-lime text-sm font-black text-ink">
            UL
          </span>
          <h1 className="mt-6 font-display text-3xl font-black tracking-tight">Archive admin</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Sign in to upload, edit, and curate memes. Visitors never see this page.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-3">
            <label className="block">
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">Email</span>
              <input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-line bg-ink px-3 py-2.5 text-sm text-bone outline-none focus:border-lime/60"
                placeholder="curator@urbanlegends.ph"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">Password</span>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-line bg-ink px-3 py-2.5 text-sm text-bone outline-none focus:border-lime/60"
                placeholder="Your admin password"
              />
            </label>

            {error && (
              <p className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                <ShieldAlert size={14} className="mt-0.5 shrink-0" />
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting} className="btn-lime w-full">
              {submitting ? 'Signing in…' : 'Sign in'}
              <ArrowRight size={16} />
            </button>
          </form>

          <p className="mt-6 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
            <LockKeyhole size={12} /> Admin access only
          </p>
        </div>
        <p className="mt-4 text-center text-xs text-muted">
          <Link to="/" className="hover:text-lime">← Back to the archive</Link>
        </p>
      </div>
    </div>
  );
}