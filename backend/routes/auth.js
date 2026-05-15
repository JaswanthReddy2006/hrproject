const express = require('express');
const router = express.Router();

// Placeholder for auth routes
router.post('/login', (req, res) => {
    res.json({ message: 'Login endpoint' });
});

module.exports = router;