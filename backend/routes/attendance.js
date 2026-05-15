const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const auth = require('../middleware/auth');

const demoAttendance = [
  { _id: 'demo-att-1', user: 'demo-user-1', date: '2026-05-01', status: 'Present' },
  { _id: 'demo-att-2', user: 'demo-user-1', date: '2026-05-02', status: 'Leave' },
  { _id: 'demo-att-3', user: 'demo-user-2', date: '2026-05-01', status: 'Present' },
];

// Mark attendance
router.post('/', auth, async (req, res) => {
  const { userId, date, status } = req.body;
  try {
    const attendance = new Attendance({
      user: userId,
      date,
      status,
    });
    await attendance.save();

    const user = await User.findById(userId);
    user.attendance.push(attendance);
    await user.save();

    res.status(201).json(attendance);
  } catch (err) {
    const attendance = {
      _id: `demo-att-${Date.now()}`,
      user: userId,
      date,
      status,
    };
    demoAttendance.push(attendance);
    res.status(201).json(attendance);
  }
});

// Get user attendance
router.get('/:userId', auth, async (req, res) => {
  try {
    const attendance = await Attendance.find({ user: req.params.userId });
    res.json(attendance);
  } catch (err) {
    res.json(demoAttendance.filter((entry) => entry.user === req.params.userId));
  }
});

module.exports = router;
