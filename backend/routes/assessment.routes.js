const express = require('express');
const router = express.Router();
const { submitAssessment } = require('../controllers/assessment.controller');

// Route for submitting assessment
router.post('/submit-assessment', submitAssessment);

// Health check route
router.get('/', (req, res) => {
  res.json({ message: 'Video Learning Assessment API is working' });
});

module.exports = router;