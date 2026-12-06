const router = require('express').Router();
const G = require('../models/Goal');
const auth = require('../middleware/auth');
router.use(auth);

const pick = (b) => ({ title: b.title, targetAmount: b.targetAmount, deadline: b.deadline || undefined });

router.get('/', async (req, res) => res.json(await G.find({ user: req.user._id }).sort({ createdAt: -1 })));

router.post('/', async (req, res) => res.status(201).json(await G.create({ ...pick(req.body), user: req.user._id })));

router.put('/:id', async (req, res) => {
  const g = await G.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, pick(req.body), { new: true, runValidators: true });
  if (!g) return res.status(404).json({ message: 'Goal not found' });
  res.json(g);
});

// Add money towards a goal
router.post('/:id/contribute', async (req, res) => {
  const amount = +req.body.amount;
  if (!(amount > 0)) return res.status(400).json({ message: 'Amount must be greater than 0' });
  const g = await G.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { $inc: { savedAmount: amount } }, { new: true });
  if (!g) return res.status(404).json({ message: 'Goal not found' });
  res.json(g);
});

router.delete('/:id', async (req, res) => {
  const g = await G.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!g) return res.status(404).json({ message: 'Goal not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
