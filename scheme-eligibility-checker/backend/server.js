require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const schemeRoutes = require('./routes/schemes');
const documentRoutes = require('./routes/documents');
const eligibilityRoutes = require('./routes/eligibility');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/scheme_eligibility_checker';
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:3000';

app.use(cors({ origin: CLIENT_ORIGIN.split(',').map((s) => s.trim()) }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    mongoConnected: mongoose.connection.readyState === 1,
  });
});

app.use('/api/schemes', schemeRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/eligibility', eligibilityRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected:', MONGODB_URI);
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    console.error('The server will still start, but scheme/eligibility endpoints will fail until MongoDB is reachable.');
  }

  app.listen(PORT, () => {
    console.log(`Scheme Eligibility Checker backend running on port ${PORT}`);
  });
}

start();

module.exports = app;
