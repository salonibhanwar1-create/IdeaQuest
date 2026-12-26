const express = require('express')
const router = express.Router()

const {
  analyseUserContext,
} = require('../controllers/contextController')

router.post('/', analyseUserContext)

module.exports = router