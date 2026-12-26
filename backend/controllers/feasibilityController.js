const {
  calculateFeasibility,
} = require('../services/feasibilityScoringService')

const scoreOpportunity = (req, res) => {
  try {
    const { idea, profile } = req.body

    if (!idea || !profile) {
      return res.status(400).json({
        success: false,
        message: 'Idea and participant profile are required.',
      })
    }

    const result = calculateFeasibility(idea, profile)

    res.status(200).json({
      success: true,
      message: 'Feasibility calculated successfully.',
      result,
    })

  } catch (error) {
    console.error('Feasibility error:', error.message)

    res.status(500).json({
      success: false,
      message: 'Feasibility calculation failed.',
    })
  }
}

module.exports = {
  scoreOpportunity,
}