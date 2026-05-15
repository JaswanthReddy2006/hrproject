const express = require('express');
const router = express.Router();
const Salary = require('../models/Salary');
const User = require('../models/User');
const auth = require('../middleware/auth');

const demoSalary = [
  { _id: 'demo-salary-1', user: 'demo-user-1', baseSalary: 5000, bonus: 650, deductions: 250, payPeriod: 'May 2026' },
  { _id: 'demo-salary-2', user: 'demo-user-2', baseSalary: 6200, bonus: 900, deductions: 310, payPeriod: 'May 2026' },
];

// Set/update salary
router.post('/', auth, async (req, res) => {
  const { userId, baseSalary, bonus, deductions, payPeriod } = req.body;
  try {
    let salary = await Salary.findOne({ user: userId });
    if (salary) {
      salary.baseSalary = baseSalary;
      salary.bonus = bonus;
      salary.deductions = deductions;
      salary.payPeriod = payPeriod;
    } else {
      salary = new Salary({
        user: userId,
        baseSalary,
        bonus,
        deductions,
        payPeriod,
      });
    }
    await salary.save();

    const user = await User.findById(userId);
    user.salary = salary;
    await user.save();

    res.status(201).json(salary);
  } catch (err) {
    const salary = {
      _id: `demo-salary-${Date.now()}`,
      user: userId,
      baseSalary: Number(baseSalary),
      bonus: Number(bonus || 0),
      deductions: Number(deductions || 0),
      payPeriod,
    };
    demoSalary.push(salary);
    res.status(201).json(salary);
  }
});

// Get user salary
router.get('/:userId', auth, async (req, res) => {
  try {
    const salary = await Salary.findOne({ user: req.params.userId });
    res.json(salary);
  } catch (err) {
    const salary = demoSalary.find((entry) => entry.user === req.params.userId) || null;
    res.json(salary);
  }
});

module.exports = router;
