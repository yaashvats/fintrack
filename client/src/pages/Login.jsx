import { useState } from 'react';
import { useAuth } from '../AuthContext';
import { errMsg } from '../api';

export default function Login() {
  const { authenticate } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'register' && !form.name.trim()) return setError('Name is required');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setBusy(true);
    try { await authenticate(mode, form); } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth" onSubmit={submit} noValidate>
        <div className="logo">💰</div>
        <h1>FinTrack</h1>
        <p className="muted">{mode === 'login' ? 'Make every dollar count 💸' : 'Start building your wealth 📈'}</p>
        {mode === 'register' && <input placeholder="Full name" value={form.name} onChange={set('name')} />}
        <input type="email" placeholder="Email" value={form.email} onChange={set('email')} />
        <input type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={set('password')} />
        {error && <div className="error">{error}</div>}
        <button className="btn" disabled={busy}>{busy ? 'Please wait...' : mode === 'login' ? '🔓 Login' : '🚀 Sign up'}</button>
        <p className="muted small">
          {mode === 'login' ? 'New here? ' : 'Already registered? '}
          <a href="#" onClick={(e) => { e.preventDefault(); setError(''); setMode(mode === 'login' ? 'register' : 'login'); }}>
            {mode === 'login' ? 'Create an account' : 'Login'}
          </a>
        </p>
      </form>
    </div>
  );
}
