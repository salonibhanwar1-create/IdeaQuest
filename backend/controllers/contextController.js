const {
  analyseContext,
} = require('../services/contextAnalysisService')

const analyseUserContext = (req, res) => {
  try {
    const profile = req.body

    if (!profile || !profile.theme) {
      return res.status(400).json({
        success: false,
        message: 'Hackathon theme is required',
      })
    }

    const context = analyseContext(profile)

    res.status(200).json({
      success: true,
      message: 'Context analysed successfully',
      context,
    })

  } catch (error) {
    console.error('Context analysis error:', error.message)

    res.status(500).json({
      success: false,
      message: 'Context analysis failed',
    })
  }
}

module.exports = {
  analyseUserContext,
}