const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Fake/In-memory DB until MongoDB is attached for real, to easily showcase functionality
mongoose.connect('mongodb://localhost:27017/hrm-system')
  .then(() => console.log('✓ MongoDB connected'))
  .catch(err => {
    console.log('⚠ MongoDB connection failed. Running in demo mode with in-memory data.');
    console.log('  To enable MongoDB, make sure mongod is running on localhost:27017');
  });

// Routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const performanceRoutes = require('./routes/performance');
const attendanceRoutes = require('./routes/attendance');
const salaryRoutes = require('./routes/salary');
const llmRoutes = require('./routes/llm');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/salary', salaryRoutes);
app.use('/api/llm', llmRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
