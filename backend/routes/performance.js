const express = require('express');
const router = express.Router();
const Performance = require('../models/Performance');
const User = require('../models/User');

const demoPerformance = [
  { _id: 'demo-perf-1', userId: 'demo-user-1', points: 74, review: 'Consistent output and good collaboration.', reviewerId: 'demo-admin', date: new Date('2026-05-01') },
  { _id: 'demo-perf-2', userId: 'demo-user-2', points: 88, review: 'Excellent attendance and strong delivery.', reviewerId: 'demo-admin', date: new Date('2026-05-02') },
];

// Get performance for a user
router.get('/:userId', async (req, res) => {
  try {
    const performances = await Performance.find({ userId: req.params.userId });
    res.json(performances);
  } catch (err) {
    res.json(demoPerformance.filter((entry) => entry.userId === req.params.userId));
  }
});

// Admin adds a performance review
router.post('/', async (req, res) => {
  try {
    const { userId, points, review, reviewerId } = req.body;
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    const newPerformance = new Performance({ userId, points, review, reviewerId });
    await newPerformance.save();

    res.json(newPerformance);
  } catch (err) {
    const newPerformance = {
      _id: `demo-perf-${Date.now()}`,
      userId,
      points: Number(points),
      review,
      reviewerId: reviewerId || 'demo-admin',
      date: new Date(),
    };
    demoPerformance.push(newPerformance);
    res.json(newPerformance);
  }
});

module.exports = router;