const {
  searchResearch,
} = require('../services/researchService')

const {
  buildResearchQueries,
} = require('../services/researchQueryBuilder')

const {
  extractProblems,
} = require('../services/problemExtractionService')

// Generate research queries.
const generateResearchQueries = async (req, res) => {
  try {
    const profile = req.body

    if (!profile || typeof profile !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'A valid participant profile is required.',
      })
    }

    const result = buildResearchQueries(profile)

    return res.status(200).json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error('Query generation error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to generate research queries.',
      error: error.message,
    })
  }
}

// Collect and evaluate research.
const getResearch = async (req, res) => {
  try {
    const { queries, profile } = req.body

    if (!Array.isArray(queries) || !queries.length) {
      return res.status(400).json({
        success: false,
        message: 'Research queries are required.',
      })
    }

    if (!profile || typeof profile !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Participant profile is required.',
      })
    }

    const papers = await searchResearch(queries, profile)

    return res.status(200).json({
      success: true,
      data: {
        summary: createSummary(papers),
        papers,
      },
    })
  } catch (error) {
    console.error('Research collection error:', error)

    return res.status(500).json({
      success: false,
      message: 'Research collection failed.',
      error: error.message,
    })
  }
}

// Extract opportunity signals.
const getProblems = async (req, res) => {
  try {
    const { papers } = req.body

    if (!Array.isArray(papers)) {
      return res.status(400).json({
        success: false,
        message: 'A valid papers array is required.',
      })
    }

    const relevantPapers = papers.filter(
      (paper) => paper?.relevance?.shouldProceed === true
    )

    const results = extractProblems(relevantPapers)

    return res.status(200).json({
      success: true,
      data: {
        totalPapers: papers.length,
        processedPapers: relevantPapers.length,
        results,
      },
    })
  } catch (error) {
    console.error('Opportunity extraction error:', error)

    return res.status(500).json({
      success: false,
      message: 'Opportunity extraction failed.',
      error: error.message,
    })
  }
}

// Complete discovery workflow in one request.
const discoverResearch = async (req, res) => {
  try {
    const profile = req.body

    if (!profile || typeof profile !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Participant profile is required.',
      })
    }

    // Stage 1: Generate research queries.
    const queryResult = buildResearchQueries(profile)
    const queries = queryResult.queries

    if (!queries || !queries.length) {
      return res.status(400).json({
        success: false,
        message: 'Could not generate research queries.',
      })
    }

    // Stage 2: Collect and evaluate research.
    const papers = await searchResearch(queries, profile)

    // Stage 3: Keep only approved research.
    const relevantPapers = papers.filter(
      (paper) => paper?.relevance?.shouldProceed === true
    )

    // Stage 4: Extract opportunity signals.
    const opportunities = extractProblems(relevantPapers)

    return res.status(200).json({
      success: true,
      message: 'Research discovery completed.',
      data: {
        queries,
        queryMetadata: queryResult.metadata || {},
        summary: createSummary(papers),
        papers,
        opportunities,
      },
    })
  } catch (error) {
    console.error('Discovery workflow error:', error)

    return res.status(500).json({
      success: false,
      message: 'Research discovery failed.',
      error: error.message,
    })
  }
}

// Research summary.
const createSummary = (papers) => ({
  totalPapers: papers.length,

  highlyRelevant: papers.filter(
    (p) => p.relevance.category === 'Highly relevant'
  ).length,

  potentiallyRelevant: papers.filter(
    (p) => p.relevance.category === 'Potentially relevant'
  ).length,

  exploratory: papers.filter(
    (p) => p.relevance.category === 'Exploratory'
  ).length,

  technicalReferences: papers.filter(
    (p) => p.relevance.category === 'Technical reference'
  ).length,

  irrelevant: papers.filter(
    (p) => p.relevance.category === 'Irrelevant'
  ).length,

  approvedForOpportunityDiscovery: papers.filter(
    (p) => p.relevance.shouldProceed
  ).length,
})

module.exports = {
  discoverResearch,
  generateResearchQueries,
  getResearch,
  getProblems,
}