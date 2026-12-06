const router = require('express').Router();
const T = require('../models/Transaction');
const auth = require('../middleware/auth');
router.use(auth);

const pick = (b) => ({ type: b.type, amount: b.amount, category: b.category, date: b.date, note: b.note });

const build = (uid, q) => {
  const f = { user: uid };
  if (['income', 'expense'].includes(q.type)) f.type = q.type;
  if (q.category) f.category = q.category;
  if (q.q) f.note = { $regex: q.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (q.from || q.to) {
    f.date = {};
    if (q.from) f.date.$gte = new Date(q.from);
    if (q.to) f.date.$lte = new Date(q.to + 'T23:59:59.999Z');
  }
  return f;
};

// List with filters + pagination
router.get('/', async (req, res) => {
  const page = Math.max(1, +req.query.page || 1);
  const limit = Math.min(50, +req.query.limit || 10);
  const f = build(req.user._id, req.query);
  const [items, total] = await Promise.all([
    T.find(f).sort({ date: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    T.countDocuments(f),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
});

// CSV report (same filters)
router.get('/export', async (req, res) => {
  const rows = await T.find(build(req.user._id, req.query)).sort({ date: -1 });
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = ['Date,Type,Category,Amount,Note',
    ...rows.map((r) => [r.date.toISOString().slice(0, 10), r.type, r.category, r.amount, r.note].map(esc).join(','))].join('\n');
  res.header('Content-Type', 'text/csv').attachment('transactions.csv').send(csv);
});

router.post('/', async (req, res) => {
  res.status(201).json(await T.create({ ...pick(req.body), user: req.user._id }));
});

router.put('/:id', async (req, res) => {
  const t = await T.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, pick(req.body), { new: true, runValidators: true });
  if (!t) return res.status(404).json({ message: 'Transaction not found' });
  res.json(t);
});

router.delete('/:id', async (req, res) => {
  const t = await T.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!t) return res.status(404).json({ message: 'Transaction not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
