const express = require('express')
const router = express.Router()

const {
  scoreOpportunity,
} = require('../controllers/feasibilityController')

router.post('/', scoreOpportunity)

module.exports = router