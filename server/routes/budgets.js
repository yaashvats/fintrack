const router = require('express').Router();
const B = require('../models/Budget');
const T = require('../models/Transaction');
const auth = require('../middleware/auth');
router.use(auth);

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const thisMonth = () => new Date().toISOString().slice(0, 7);

router.get('/', async (req, res) => {
  const month = req.query.month || thisMonth();
  if (!MONTH.test(month)) return res.status(400).json({ message: 'month must be YYYY-MM' });
  const [y, m] = month.split('-').map(Number);
  const start = new Date(Date.UTC(y, m - 1, 1)), end = new Date(Date.UTC(y, m, 1));
  const [budgets, spent] = await Promise.all([
    B.find({ user: req.user._id, month }).sort({ category: 1 }),
    T.aggregate([
      { $match: { user: req.user._id, type: 'expense', date: { $gte: start, $lt: end } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
    ]),
  ]);
  const map = Object.fromEntries(spent.map((s) => [s._id, s.total]));
  res.json(budgets.map((b) => ({ ...b.toObject(), spent: map[b.category] || 0 })));
});

// Create or update the budget for a category in a month
router.post('/', async (req, res) => {
  const { month, category, limit } = req.body;
  if (!MONTH.test(month || '') || !category || !(+limit > 0))
    return res.status(400).json({ message: 'month (YYYY-MM), category and a positive limit are required' });
  const b = await B.findOneAndUpdate(
    { user: req.user._id, month, category },
    { limit },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.status(201).json(b);
});

router.delete('/:id', async (req, res) => {
  const b = await B.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!b) return res.status(404).json({ message: 'Budget not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
