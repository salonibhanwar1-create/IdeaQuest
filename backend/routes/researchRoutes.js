const express = require('express')
const router = express.Router()

const {
  getResearch,
  getProblems,
  generateResearchQueries,
  discoverResearch,
} = require('../controllers/researchController')

// Complete query generation + research workflow
router.post('/discover', discoverResearch)

// Generate queries only
router.post('/generate', generateResearchQueries)

// Research collection using manual queries
router.post('/', getResearch)

// Opportunity signal extraction
router.post('/extract', getProblems)

module.exports = router