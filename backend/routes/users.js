const express = require('express');
const router = express.Router();
const User = require('../models/User');

const demoUsers = [
    {
        _id: 'demo-admin',
        name: 'HR Manager',
        email: 'admin@hrm.local',
        role: 'admin',
        points: 0,
        salary: 0,
        attendance: [],
        performance: [],
    },
    {
        _id: 'demo-user-1',
        name: 'John Doe',
        email: 'john@hrm.local',
        role: 'user',
        points: 74,
        salary: 'demo-salary-1',
        attendance: ['demo-att-1', 'demo-att-2'],
        performance: ['demo-perf-1'],
    },
    {
        _id: 'demo-user-2',
        name: 'Alice Smith',
        email: 'alice@hrm.local',
        role: 'user',
        points: 88,
        salary: 'demo-salary-2',
        attendance: ['demo-att-3'],
        performance: ['demo-perf-2'],
    },
];

// Placeholder for user routes
router.get('/', async (req, res) => {
    try {
        const users = await User.find();
        res.json(users);
    } catch (err) {
        res.json(demoUsers);
    }
});

module.exports = router;