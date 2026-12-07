import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminLoginPage() {
  const { user, isAuthenticated, loading, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@altira.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated && user?.role === 'ADMIN') {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedIn = await login(email.trim(), password);
      if (loggedIn?.role !== 'ADMIN') {
        setError('This account does not have Administrator privileges.');
        setSubmitting(false);
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid admin credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-950 px-4 text-white">
      <div className="w-full max-w-[420px] rounded-lg border border-neutral-800 bg-neutral-900 p-8 shadow-2xl">
        <div className="flex items-center gap-2 text-[12px] uppercase tracking-widest text-neutral-400">
          <ShieldCheck size={15} />
          <span>Altira Executive</span>
        </div>

        <h1 className="mt-2 font-serif text-[32px] leading-tight">Admin Portal</h1>
        <p className="mt-1 text-[13px] text-neutral-400">
          Sign in with your administrator account to manage Altira.
        </p>

        <div className="mt-4 rounded-md border border-neutral-800 bg-neutral-950 px-3.5 py-2.5 text-[12px] text-neutral-300">
          Default Admin: <code className="text-white">admin@altira.com</code> /{' '}
          <code className="text-white">Admin@123</code>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-[12px] font-medium text-neutral-300">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-[4px] border border-neutral-700 bg-neutral-950 px-3.5 text-[14px] text-white outline-none focus:border-white"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-neutral-300">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="mt-1.5 h-11 w-full rounded-[4px] border border-neutral-700 bg-neutral-950 px-3.5 text-[14px] text-white outline-none focus:border-white"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-[4px] bg-red-950/70 px-3 py-2 text-[12px] text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-[4px] bg-white text-[14px] font-semibold text-black transition-colors hover:bg-neutral-200 disabled:opacity-50"
          >
            <Lock size={15} />
            {submitting ? 'Signing in...' : 'Sign In to Admin Panel'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link to="/" className="text-[12px] text-neutral-400 underline underline-offset-2 hover:text-white">
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
