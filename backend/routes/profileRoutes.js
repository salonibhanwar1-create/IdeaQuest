const express = require('express')
const router = express.Router()

const { receiveProfile } = require('../controllers/profileController')

router.post('/', receiveProfile)

module.exports = router