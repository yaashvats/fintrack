const router = require('express').Router();
const T = require('../models/Transaction');
const auth = require('../middleware/auth');
router.use(auth);

router.get('/summary', async (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return res.status(400).json({ message: 'month must be YYYY-MM' });
  const [y, m] = month.split('-').map(Number);
  const start = new Date(Date.UTC(y, m - 1, 1)), end = new Date(Date.UTC(y, m, 1));
  const sixAgo = new Date(Date.UTC(y, m - 6, 1));
  const uid = req.user._id;

  const [totals, byCategory, raw] = await Promise.all([
    T.aggregate([{ $match: { user: uid, date: { $gte: start, $lt: end } } }, { $group: { _id: '$type', total: { $sum: '$amount' } } }]),
    T.aggregate([
      { $match: { user: uid, type: 'expense', date: { $gte: start, $lt: end } } },
      { $group: { _id: '$category', value: { $sum: '$amount' } } },
      { $sort: { value: -1 } },
    ]),
    T.aggregate([
      { $match: { user: uid, date: { $gte: sixAgo, $lt: end } } },
      { $group: { _id: { m: { $dateToString: { format: '%Y-%m', date: '$date' } }, t: '$type' }, total: { $sum: '$amount' } } },
    ]),
  ]);

  const get = (t) => totals.find((x) => x._id === t)?.total || 0;
  const trend = [];
  for (let i = 5; i >= 0; i--) {
    const label = new Date(Date.UTC(y, m - 1 - i, 1)).toISOString().slice(0, 7);
    const val = (t) => raw.find((r) => r._id.m === label && r._id.t === t)?.total || 0;
    trend.push({ month: label, income: val('income'), expense: val('expense') });
  }
  res.json({
    month, income: get('income'), expense: get('expense'), balance: get('income') - get('expense'),
    byCategory: byCategory.map((c) => ({ name: c._id, value: c.value })), trend,
  });
});

module.exports = router;
