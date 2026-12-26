const express = require('express')
const router = express.Router()

const {
  researchHackathon,
  analyseHackathon,
} = require('../controllers/hackathonController')

// Research only
router.post('/', researchHackathon)

// Research + extraction + source corroboration
router.post('/analyse', analyseHackathon)

module.exports = router