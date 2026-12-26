const { searchHackathon } = require('../services/hackathonResearchService')
const { extractHackathonInfo } = require('../services/hackathonExtractionService')
const { verifyHackathonInfo } = require('../services/hackathonVerificationService')


// Research only
const researchHackathon = async (req, res) => {
  try {
    const { hackathonName, officialUrl } = req.body

    if (!hackathonName || !hackathonName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Hackathon name is required.',
      })
    }

    // Pass both values to the research service
    const research = await searchHackathon(
      hackathonName,
      officialUrl
    )

    return res.status(200).json({
      success: true,
      message: 'Hackathon research completed.',
      data: research,
    })

  } catch (error) {
    console.error('Hackathon research error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to research this hackathon.',
      error: error.message,
    })
  }
}


// Research + extraction + corroboration
const analyseHackathon = async (req, res) => {
  try {
    const { hackathonName, officialUrl } = req.body

    if (!hackathonName || !hackathonName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Hackathon name is required.',
      })
    }

    // 1. Research
    const research = await searchHackathon(
      hackathonName,
      officialUrl
    )

    // 2. Extract information
    const extractedInfo = extractHackathonInfo(research)

    // 3. Check source corroboration
    const verifiedInfo = verifyHackathonInfo(extractedInfo)

    return res.status(200).json({
      success: true,
      message: 'Hackathon analysis completed.',
      data: {
        research,
        extractedInfo,
        verifiedInfo,
      },
    })

  } catch (error) {
    console.error('Hackathon analysis error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to analyse this hackathon.',
      error: error.message,
    })
  }
}


module.exports = {
  researchHackathon,
  analyseHackathon,
}