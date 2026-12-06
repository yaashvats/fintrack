import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { errMsg } from '../api';
import { money, thisMonth } from '../constants';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#a855f7', '#ec4899', '#84cc16', '#64748b'];

export default function Dashboard() {
  const [month, setMonth] = useState(thisMonth());
  const [data, setData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    Promise.all([api.get('/analytics/summary', { params: { month } }), api.get('/budgets', { params: { month } })])
      .then(([s, b]) => { setData(s.data); setAlerts(b.data.filter((x) => x.spent >= 0.8 * x.limit)); })
      .catch((e) => setError(errMsg(e)));
  }, [month]);

  return (
    <>
      <div className="row between">
        <h2>📊 Dashboard</h2>
        <input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
      </div>
      {error && <div className="error">{error}</div>}
      {!data ? <p className="muted">Loading...</p> : (
        <>
          <div className="grid3">
            <div className="card stat s-in"><i>💵</i><span>Income</span><b className="green">{money(data.income)}</b></div>
            <div className="card stat s-out"><i>💸</i><span>Expenses</span><b className="red">{money(data.expense)}</b></div>
            <div className="card stat s-bal"><i>🏦</i><span>Balance</span><b className={data.balance < 0 ? 'red' : ''}>{money(data.balance)}</b></div>
          </div>

          {alerts.length > 0 && (
            <div className="card warn">
              <b>🚨 Budget alerts</b>
              {alerts.map((a) => (
                <div key={a._id}>
                  {a.category}: {money(a.spent)} of {money(a.limit)} ({Math.round((a.spent / a.limit) * 100)}%)
                  {a.spent > a.limit ? ' - over budget!' : ' - nearing limit'}
                </div>
              ))}
            </div>
          )}

          <div className="grid2">
            <div className="card">
              <h3>🍕 Spending by category</h3>
              {data.byCategory.length === 0 ? <p className="muted">No expenses this month.</p> : (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={data.byCategory} dataKey="value" nameKey="name" outerRadius={90} label>
                      {data.byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => money(v)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="card">
              <h3>📈 Last 6 months</h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.trend}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip formatter={(v) => money(v)} />
                  <Legend />
                  <Bar dataKey="income" fill="#22c55e" />
                  <Bar dataKey="expense" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </>
  );
}
