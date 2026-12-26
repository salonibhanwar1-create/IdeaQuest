const signalPatterns = {
  problem: [
    'challenge',
    'challenges',
    'problem',
    'problems',
    'barrier',
    'barriers',
    'limitation',
    'limitations',
    'difficulty',
    'difficulties',
    'lack of',
    'gap',
    'gaps',
    'inequality',
    'inaccessible',
    'inaccessibility',
    'underserved',
    'underrepresented',
    'struggle',
    'struggles',
    'risk',
    'risks',
    'failure',
    'failures',
    'constraint',
    'constraints',
    'inefficient',
    'inefficiency',
    'inadequate',
    'insufficient',
    'poor usability',
    'low accuracy',
    'lack of transparency',
    'lack of trust',
    'security concern',
    'privacy concern',
    'not scalable',
    'difficult to maintain',
  ],

  technology: [
    'artificial intelligence',
    'machine learning',
    'deep learning',
    'generative ai',
    'blockchain',
    'robotics',
    'internet of things',
    'computer vision',
    'natural language processing',
    'large language model',
    'neural network',
  ],

  researchFinding: [
    'we found',
    'our findings',
    'results show',
    'results suggest',
    'we demonstrate',
    'we propose',
    'we introduce',
    'our study shows',
    'this study demonstrates',
    'our analysis reveals',
    'the findings indicate',
    'the results indicate',
  ],

  improvement: [
    'improve',
    'improves',
    'improved',
    'improvement',
    'enhance',
    'enhances',
    'enhanced',
    'optimization',
    'optimizes',
    'reduce',
    'reduces',
    'reduced',
    'increase efficiency',
    'more efficient',
    'performance improvement',
  ],

  emergingTrend: [
    'emerging technology',
    'rapidly growing',
    'growing adoption',
    'increasing adoption',
    'recent advances',
    'rapid development',
    'new generation',
    'future applications',
  ],

  creativeCombination: [
    'combining',
    'combined with',
    'integration of',
    'integrating',
    'hybrid approach',
    'interdisciplinary',
    'cross-disciplinary',
    'combination of',
  ],
}

// Phrases that usually describe general background,
// rather than a concrete opportunity signal.
const genericPhrases = [
  'is taking over many spheres',
  'is revolutionizing',
  'has transformed many industries',
  'plays an important role',
  'has become increasingly popular',
  'has gained significant attention',
  'is widely used',
  'has numerous applications',
  'is a promising technology',
  'offers significant potential',
]

// Normalize text for consistent comparison.
const normalizeText = (text) => {
  return String(text || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[“”‘’]/g, "'")
    .trim()
}

// Match complete phrases rather than accidental substrings.
const findMatchingPatterns = (sentence, patterns) => {
  const normalizedSentence = normalizeText(sentence)

  return patterns.filter((pattern) => {
    const escaped = pattern.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    )

    const regex = new RegExp(
      `(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`,
      'i'
    )

    return regex.test(normalizedSentence)
  })
}

// Split abstracts into individual sentences.
const extractSentences = (abstract) => {
  if (!abstract) return []

  return String(abstract)
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length >= 45)
    .filter((sentence) => sentence.length <= 700)
}

// Remove generic background statements.
const isGenericStatement = (sentence) => {
  const normalizedSentence = normalizeText(sentence)

  return genericPhrases.some((phrase) =>
    normalizedSentence.includes(phrase)
  )
}

// Determine whether a sentence describes an actual issue.
const hasConcreteProblemEvidence = (matches) => {
  const problemTerms = matches.problem || []

  if (problemTerms.length === 0) {
    return false
  }

  const strongProblemTerms = [
    'limitation',
    'limitations',
    'lack of',
    'gap',
    'gaps',
    'inaccessible',
    'inaccessibility',
    'inadequate',
    'insufficient',
    'inefficient',
    'inefficiency',
    'constraint',
    'constraints',
    'failure',
    'failures',
    'poor usability',
    'low accuracy',
    'lack of transparency',
    'lack of trust',
    'security concern',
    'privacy concern',
    'not scalable',
    'difficult to maintain',
  ]

  return problemTerms.some((term) =>
    strongProblemTerms.includes(term)
  )
}

// Classify a sentence using multiple evidence categories.
const classifySentence = (sentence) => {
  const matches = {}

  for (const [category, patterns] of Object.entries(
    signalPatterns
  )) {
    const matched = findMatchingPatterns(
      sentence,
      patterns
    )

    if (matched.length > 0) {
      matches[category] = matched
    }
  }

  const categories = Object.keys(matches)

  if (categories.length === 0) {
    return null
  }

  const hasProblem = categories.includes('problem')
  const hasResearchFinding = categories.includes('researchFinding')
  const hasImprovement = categories.includes('improvement')
  const hasTechnology = categories.includes('technology')

  // Technology alone is background information,
  // not an opportunity signal.
  if (
    categories.length === 1 &&
    hasTechnology
  ) {
    return null
  }

  // Generic research language without a concrete
  // finding or issue is insufficient.
  if (
    hasResearchFinding &&
    !hasProblem &&
    !hasImprovement &&
    !categories.includes('creativeCombination') &&
    !categories.includes('emergingTrend')
  ) {
    return null
  }

  // An explicit problem is stronger evidence than
  // a generic technology or trend statement.
  if (
    hasProblem &&
    !hasConcreteProblemEvidence(matches) &&
    !hasResearchFinding &&
    !hasImprovement
  ) {
    return null
  }

  return {
    categories,
    matchedKeywords: [
      ...new Set(Object.values(matches).flat()),
    ],
    evidenceType: hasConcreteProblemEvidence(matches)
      ? 'Problem or research gap'
      : hasProblem
        ? 'Potential problem'
        : hasResearchFinding
          ? 'Research finding'
          : hasImprovement
            ? 'Improvement'
            : categories.includes('emergingTrend')
              ? 'Emerging trend'
              : 'Creative combination',
  }
}

// Generate a stable sentence key for deduplication.
const getSentenceKey = (sentence) => {
  return normalizeText(sentence)
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

// Extract opportunity signals from research papers.
const extractProblems = (papers) => {
  if (!Array.isArray(papers)) {
    throw new Error(
      'Research papers must be provided as an array.'
    )
  }

  const extractedSignals = []
  const seenSignals = new Set()

  papers.forEach((paper) => {
    if (!paper || !paper.abstract) return

    const sentences = extractSentences(paper.abstract)

    let paperSignalCount = 0

    for (const sentence of sentences) {
      if (paperSignalCount >= 5) break

      if (isGenericStatement(sentence)) continue

      const classification = classifySentence(sentence)

      if (!classification) continue

      const sentenceKey = getSentenceKey(sentence)
      const paperKey = paper.doi || paper.id || paper.title

      const uniqueKey = `${paperKey}:${sentenceKey}`

      if (seenSignals.has(uniqueKey)) continue

      seenSignals.add(uniqueKey)

      extractedSignals.push({
        id: `${paper.id}-${paperSignalCount}`,

        problem: sentence,

        signalType: classification.categories,

        evidenceType: classification.evidenceType,

        matchedKeywords: classification.matchedKeywords,

        source: {
          paperTitle: paper.title,
          paperYear: paper.year,
          paperUrl: paper.url,
          paperId: paper.id,
          searchQuery: paper.searchQuery,
        },

        classification: 'Opportunity signal',

        confidence: 'Unverified',

        verificationNote:
          'Automatically extracted using rule-based textual analysis. This signal requires source review and independent validation before being treated as a confirmed problem or project opportunity.',
      })

      paperSignalCount++
    }
  })

  return extractedSignals
}

module.exports = {
  extractProblems,
}