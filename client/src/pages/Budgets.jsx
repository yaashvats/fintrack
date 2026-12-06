import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { EXPENSE_CATS, money, thisMonth } from '../constants';

export default function Budgets() {
  const [month, setMonth] = useState(thisMonth());
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ category: 'Food', limit: '' });
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api.get('/budgets', { params: { month } }).then((r) => setList(r.data)).catch((e) => setError(errMsg(e)));
  }, [month]);
  useEffect(load, [load]);

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (!(+form.limit > 0)) return setError('Enter a budget limit greater than 0');
    try { await api.post('/budgets', { ...form, month }); setForm({ ...form, limit: '' }); load(); }
    catch (err) { setError(errMsg(err)); }
  };
  const remove = async (id) => { try { await api.delete(`/budgets/${id}`); load(); } catch (err) { setError(errMsg(err)); } };

  return (
    <>
      <div className="row between">
        <h2>🎯 Monthly budgets</h2>
        <input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
      </div>
      <form className="card row wrap" onSubmit={save} noValidate>
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          {EXPENSE_CATS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input type="number" min="1" placeholder="Limit ($)" value={form.limit} onChange={(e) => setForm({ ...form, limit: e.target.value })} />
        <button className="btn">Set budget</button>
        <span className="muted small">Setting an existing category updates its limit.</span>
      </form>
      {error && <div className="error">{error}</div>}

      {list.length === 0 && <p className="muted">No budgets set for this month.</p>}
      {list.map((b) => {
        const pct = Math.round((b.spent / b.limit) * 100);
        return (
          <div className="card" key={b._id}>
            <div className="row between">
              <b>{b.category}</b>
              <button className="link danger" onClick={() => remove(b._id)}>Delete</button>
            </div>
            <div className="bar"><div className={pct > 100 ? 'fill over' : pct >= 80 ? 'fill near' : 'fill'} style={{ width: `${Math.min(pct, 100)}%` }} /></div>
            <div className="row between small">
              <span>{money(b.spent)} of {money(b.limit)} ({pct}%)</span>
              <span className={b.limit - b.spent < 0 ? 'red' : 'muted'}>
                {b.limit - b.spent < 0 ? `Over by ${money(b.spent - b.limit)}` : `${money(b.limit - b.spent)} left`}
              </span>
            </div>
          </div>
        );
      })}
    </>
  );
}
