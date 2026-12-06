import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { ALL_CATS, EXPENSE_CATS, INCOME_CATS, money, today } from '../constants';

const blank = { type: 'expense', amount: '', category: 'Food', date: today(), note: '' };

export default function Transactions() {
  const [list, setList] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [filters, setFilters] = useState({ type: '', category: '', q: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const params = { ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)), page };
    api.get('/transactions', { params }).then((r) => setList(r.data)).catch((e) => setError(errMsg(e)));
  }, [filters, page]);
  useEffect(load, [load]);

  const setF = (k) => (e) => { setPage(1); setFilters({ ...filters, [k]: e.target.value }); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const cats = form.type === 'income' ? INCOME_CATS : EXPENSE_CATS;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!(+form.amount > 0)) return setError('Amount must be greater than 0');
    if (!form.date) return setError('Date is required');
    try {
      if (editId) await api.put(`/transactions/${editId}`, form); else await api.post('/transactions', form);
      setForm(blank); setEditId(null); load();
    } catch (err) { setError(errMsg(err)); }
  };

  const edit = (t) => {
    setEditId(t._id);
    setForm({ type: t.type, amount: t.amount, category: t.category, date: t.date.slice(0, 10), note: t.note || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try { await api.delete(`/transactions/${id}`); load(); } catch (err) { setError(errMsg(err)); }
  };

  const exportCsv = async () => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    try {
      const r = await api.get('/transactions/export', { params, responseType: 'blob' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(r.data);
      a.download = 'transactions.csv';
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (err) { setError(errMsg(err)); }
  };

  return (
    <>
      <h2>💳 Transactions</h2>
      <form className="card form-grid" onSubmit={submit} noValidate>
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, category: e.target.value === 'income' ? 'Salary' : 'Food' })}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <input type="number" step="0.01" min="0" placeholder="Amount ($)" value={form.amount} onChange={set('amount')} />
        <select value={form.category} onChange={set('category')}>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        <input type="date" value={form.date} onChange={set('date')} />
        <input placeholder="Note (optional)" maxLength={200} value={form.note} onChange={set('note')} />
        <div className="row">
          <button className="btn">{editId ? '✔ Update' : '➕ Add'}</button>
          {editId && <button type="button" className="btn ghost" onClick={() => { setEditId(null); setForm(blank); }}>Cancel</button>}
        </div>
      </form>
      {error && <div className="error">{error}</div>}

      <div className="card">
        <div className="filters">
          <select value={filters.type} onChange={setF('type')}>
            <option value="">All types</option><option value="income">Income</option><option value="expense">Expense</option>
          </select>
          <select value={filters.category} onChange={setF('category')}>
            <option value="">All categories</option>{ALL_CATS.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input placeholder="Search notes" value={filters.q} onChange={setF('q')} />
          <input type="date" value={filters.from} onChange={setF('from')} title="From" />
          <input type="date" value={filters.to} onChange={setF('to')} title="To" />
          <button className="btn ghost" onClick={exportCsv}>⬇ Export CSV</button>
        </div>

        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Note</th><th className="r">Amount</th><th /></tr></thead>
            <tbody>
              {list.items.map((t) => (
                <tr key={t._id}>
                  <td>{t.date.slice(0, 10)}</td>
                  <td><span className={`pill ${t.type}`}>{t.type}</span></td>
                  <td>{t.category}</td>
                  <td>{t.note}</td>
                  <td className={`r ${t.type === 'income' ? 'green' : 'red'}`}>{t.type === 'income' ? '+' : '-'}{money(t.amount)}</td>
                  <td className="r nowrap">
                    <button className="link" onClick={() => edit(t)}>Edit</button>
                    <button className="link danger" onClick={() => remove(t._id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {list.items.length === 0 && <tr><td colSpan="6" className="muted center">No transactions found.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="row between">
          <span className="muted small">{list.total} total</span>
          <div className="row">
            <button className="btn ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
            <span>{list.page} / {list.pages}</span>
            <button className="btn ghost" disabled={page >= list.pages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </div>
      </div>
    </>
  );
}
