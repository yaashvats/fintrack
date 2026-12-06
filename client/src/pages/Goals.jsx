import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { money } from '../constants';

export default function Goals() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ title: '', targetAmount: '', deadline: '' });
  const [add, setAdd] = useState({});
  const [error, setError] = useState('');

  const load = useCallback(() => { api.get('/goals').then((r) => setList(r.data)).catch((e) => setError(errMsg(e))); }, []);
  useEffect(load, [load]);

  const create = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) return setError('Goal title is required');
    if (!(+form.targetAmount > 0)) return setError('Target must be greater than 0');
    try { await api.post('/goals', form); setForm({ title: '', targetAmount: '', deadline: '' }); load(); }
    catch (err) { setError(errMsg(err)); }
  };
  const contribute = async (id) => {
    setError('');
    try { await api.post(`/goals/${id}/contribute`, { amount: add[id] }); setAdd({ ...add, [id]: '' }); load(); }
    catch (err) { setError(errMsg(err)); }
  };
  const remove = async (id) => {
    if (!window.confirm('Delete this goal?')) return;
    try { await api.delete(`/goals/${id}`); load(); } catch (err) { setError(errMsg(err)); }
  };

  return (
    <>
      <h2>🏆 Savings goals</h2>
      <form className="card row wrap" onSubmit={create} noValidate>
        <input placeholder="Goal (e.g. New Laptop 💻)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input type="number" min="1" placeholder="Target ($)" value={form.targetAmount} onChange={(e) => setForm({ ...form, targetAmount: e.target.value })} />
        <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} title="Deadline (optional)" />
        <button className="btn">Add goal</button>
      </form>
      {error && <div className="error">{error}</div>}

      {list.length === 0 && <p className="muted">No goals yet.</p>}
      {list.map((g) => {
        const pct = Math.min(100, Math.round((g.savedAmount / g.targetAmount) * 100));
        return (
          <div className="card" key={g._id}>
            <div className="row between">
              <b>{g.title}{pct >= 100 && ' 🎉 achieved!'}</b>
              <button className="link danger" onClick={() => remove(g._id)}>Delete</button>
            </div>
            <div className="bar"><div className="fill" style={{ width: `${pct}%` }} /></div>
            <div className="row between small">
              <span>{money(g.savedAmount)} of {money(g.targetAmount)} ({pct}%)</span>
              <span className="muted">{g.deadline ? `Due ${g.deadline.slice(0, 10)}` : 'No deadline'}</span>
            </div>
            <div className="row">
              <input type="number" min="1" placeholder="Add amount" value={add[g._id] || ''} onChange={(e) => setAdd({ ...add, [g._id]: e.target.value })} />
              <button className="btn ghost" onClick={() => contribute(g._id)}>Add savings</button>
            </div>
          </div>
        );
      })}
    </>
  );
}
