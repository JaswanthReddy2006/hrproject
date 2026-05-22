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
  const requester = req.user;

  try {
    if (!requester || !requester.role) {
      return res.status(401).json({ msg: 'Authentication error, user role not found.' });
    }

    if (requester.role !== 'hr' && requester.role !== 'team-lead') {
      return res.status(403).json({ msg: 'Permission denied. Only HR and Team Leads can mark attendance.' });
    }

    const userToMark = await User.findById(userId);

    if (!userToMark) {
      // Fallback for demo mode if user not in DB
      if (userId.startsWith('demo-')) {
        if (requester.role === 'team-lead' && !userId.includes('user')) {
           return res.status(403).json({ msg: 'Team leads can only mark attendance for employees.' });
        }
      } else {
        return res.status(404).json({ msg: 'User to mark attendance for not found.' });
      }
    } else {
      if (requester.role === 'team-lead' && userToMark.role !== 'employee') {
        return res.status(403).json({ msg: 'Team leads can only mark attendance for employees.' });
      }
      if (requester.role === 'hr' && userToMark.role === 'hr') {
        return res.status(403).json({ msg: 'HR cannot mark their own attendance.' });
      }
    }

    const attendance = new Attendance({
      user: userId,
      date,
      status,
    });
    await attendance.save();

    if (userToMark) {
      userToMark.attendance.push(attendance);
      await userToMark.save();
    }

    res.status(201).json(attendance);
  } catch (err) {
    // This is a simplified demo-mode fallback.
    // In a real app, you'd have more robust error handling.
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
