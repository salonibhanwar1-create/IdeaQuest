const MAX_PAPERS_PER_QUERY = 10
const MAX_UNIQUE_PAPERS = 30

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'for',
  'with', 'from', 'into', 'about', 'that', 'this',
  'these', 'those', 'what', 'when', 'where',
  'which', 'who', 'how', 'why', 'can', 'could',
  'should', 'would', 'will', 'their', 'there',
  'they', 'them', 'are', 'was', 'were', 'been',
  'being', 'have', 'has', 'had', 'its', 'our',
  'your', 'any', 'all', 'new', 'using', 'use',
  'in', 'on', 'at', 'by', 'of', 'to', 'is',
  'as', 'it', 'we', 'also', 'such', 'more',
  'most', 'other',
])

const BROAD_TERMS = new Set([
  'research', 'applications', 'application',
  'technology', 'technologies', 'emerging',
  'development', 'developing', 'approach',
  'approaches', 'system', 'systems', 'analysis',
  'study', 'studies', 'review', 'methods',
  'method', 'ai', 'powered',
])

const normalizeTechnicalPhrases = (text) => {
  return String(text || '')
    .toLowerCase()
    .replace(/\bnode\.js\b/g, 'nodejs')
    .replace(/\bnext\.js\b/g, 'nextjs')
    .replace(/\bvue\.js\b/g, 'vuejs')
    .replace(/\breact\.js\b/g, 'reactframework')
    .replace(/\breact native\b/g, 'reactframework')
    .replace(/\bc\+\+/g, 'cplusplus')
    .replace(/\bc#/g, 'csharp')
    .replace(/\.net\b/g, 'dotnet')
    .replace(/\basp\.net\b/g, 'aspnet')
    .replace(/\bmachine learning\b/g, 'machinelearning')
    .replace(/\bdeep learning\b/g, 'deeplearning')
    .replace(/\bartificial intelligence\b/g, 'artificialintelligence')
    .replace(/\bgenerative ai\b/g, 'generativeai')
    .replace(/\blarge language models?\b/g, 'llm')
    .replace(/\breact\b/g, 'reactframework')
}

const normalizeText = (text) => {
  return normalizeTechnicalPhrases(text)
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const getTokens = (text) => {
  return normalizeText(text)
    .split(' ')
    .filter(Boolean)
}

const getMeaningfulTerms = (text) => {
  return [
    ...new Set(
      getTokens(text).filter(
        (word) =>
          word.length > 1 &&
          !STOP_WORDS.has(word)
      )
    ),
  ]
}

const getPhrases = (text) => {
  const tokens = getMeaningfulTerms(text)
  const phrases = []

  for (let i = 0; i < tokens.length - 1; i++) {
    phrases.push(`${tokens[i]} ${tokens[i + 1]}`)
  }

  return phrases
}

const calculateFieldScore = (reference, text) => {
  if (!reference || !text) {
    return {
      score: 0,
      matchedTerms: [],
      matchedPhrases: [],
    }
  }

  const referenceTerms = getMeaningfulTerms(reference)
  const referencePhrases = getPhrases(reference)

  if (referenceTerms.length === 0) {
    return {
      score: 0,
      matchedTerms: [],
      matchedPhrases: [],
    }
  }

  const normalizedText = normalizeText(text)
  const textTokens = new Set(normalizedText.split(' '))
  const matchedTerms = referenceTerms.filter(
    (term) => textTokens.has(term)
  )

  const matchedPhrases = referencePhrases.filter(
    (phrase) => normalizedText.includes(phrase)
  )

  const weightedTerms = referenceTerms.map((term) => ({
    term,
    weight: BROAD_TERMS.has(term) ? 0.2 : 1,
  }))

  const totalWeight = weightedTerms.reduce(
    (sum, item) => sum + item.weight,
    0
  )

  const matchedWeight = weightedTerms
    .filter((item) => matchedTerms.includes(item.term))
    .reduce((sum, item) => sum + item.weight, 0)

  let score = totalWeight
    ? (matchedWeight / totalWeight) * 100
    : 0

  // Matching a complete phrase is stronger than
  // matching its individual words separately.
  if (matchedPhrases.length > 0) {
    score = Math.min(100, score + 10)
  }

  return {
    score: Math.round(score),
    matchedTerms,
    matchedPhrases,
  }
}

const calculateDimension = (reference, title, abstract) => {
  const titleResult = calculateFieldScore(reference, title)
  const abstractResult = calculateFieldScore(reference, abstract)

  const score = Math.round(
    titleResult.score * 0.65 +
    abstractResult.score * 0.35
  )

  return {
    score,
    titleScore: titleResult.score,
    abstractScore: abstractResult.score,
    matchedTerms: [
      ...new Set([
        ...titleResult.matchedTerms,
        ...abstractResult.matchedTerms,
      ]),
    ],
    matchedPhrases: [
      ...new Set([
        ...titleResult.matchedPhrases,
        ...abstractResult.matchedPhrases,
      ]),
    ],
  }
}

const calculateRelevance = (profile, title, abstract) => {
  const challenge = profile?.challenge || ''
  const theme = profile?.theme || ''
  const technicalContext = [
    profile?.skills,
    profile?.preferredTech,
  ]
    .filter(Boolean)
    .join(' ')

  const challengeResult = calculateDimension(
    challenge,
    title,
    abstract
  )

  const themeResult = calculateDimension(
    theme,
    title,
    abstract
  )

  const technicalResult = calculateDimension(
    technicalContext,
    title,
    abstract
  )

  const relevanceScore = Math.round(
    challengeResult.score * 0.50 +
    themeResult.score * 0.25 +
    technicalResult.score * 0.25
  )

  const challengeTerms = getMeaningfulTerms(challenge)

  const hasSpecificChallengeMatch =
    challengeResult.matchedTerms.some(
      (term) => !BROAD_TERMS.has(term)
    )

  let category
  let shouldProceed
  let reason

  if (
    challengeTerms.length > 0 &&
    hasSpecificChallengeMatch &&
    challengeResult.score >= 50 &&
    relevanceScore >= 45
  ) {
    category = 'Highly relevant'
    shouldProceed = true
    reason = 'Strong connection to the hackathon challenge, supported by the overall relevance score.'
  } else if (
    challengeTerms.length > 0 &&
    hasSpecificChallengeMatch &&
    challengeResult.score >= 20 &&
    relevanceScore >= 25
  ) {
    category = 'Potentially relevant'
    shouldProceed = true
    reason = 'Some connection to the hackathon challenge exists, but stronger evidence is needed.'
  } else if (
    themeResult.score >= 25
  ) {
    category = 'Exploratory'
    shouldProceed = false
    reason = 'The paper relates to the hackathon theme, but a clear challenge connection has not been established.'
  } else if (
    technicalResult.score >= 25
  ) {
    category = 'Technical reference'
    shouldProceed = false
    reason = 'The paper may inform implementation, but it does not establish a meaningful challenge connection.'
  } else {
    category = 'Irrelevant'
    shouldProceed = false
    reason = 'Insufficient evidence of relevance to the challenge, theme, or technical context.'
  }

  return {
    relevanceScore,

    dimensions: {
      challenge: challengeResult,
      theme: themeResult,
      technical: technicalResult,
    },

    matchedTerms: [
      ...new Set([
        ...challengeResult.matchedTerms,
        ...themeResult.matchedTerms,
        ...technicalResult.matchedTerms,
      ]),
    ],

    category,
    shouldProceed,
    reason,
  }
}

const reconstructAbstract = (invertedIndex) => {
  if (!invertedIndex) return ''

  const words = []

  for (const [word, positions] of Object.entries(invertedIndex)) {
    positions.forEach((position) => {
      words[position] = word
    })
  }

  return words.filter(Boolean).join(' ')
}

const normalizeTitle = (title) => {
  return normalizeText(title)
    .replace(/\s+/g, ' ')
    .trim()
}

const getPaperKey = (paper) => {
  if (paper.doi) {
    return paper.doi.toLowerCase().trim()
  }

  return normalizeTitle(paper.title)
}

const searchResearch = async (queries, profile = {}) => {
  if (!Array.isArray(queries)) {
    throw new Error('Research queries must be provided as an array.')
  }

  if (!profile || typeof profile !== 'object') {
    throw new Error('A valid participant profile must be provided.')
  }

  const validQueries = [
    ...new Set(
      queries
        .filter(
          (query) =>
            typeof query === 'string' &&
            query.trim().length > 0
        )
        .map((query) => query.trim())
    ),
  ]

  const allPapers = []

  for (const query of validQueries) {
    const url = new URL('https://api.openalex.org/works')

    url.searchParams.set('search', query)
    url.searchParams.set('per-page', MAX_PAPERS_PER_QUERY)

    url.searchParams.set(
      'select',
      [
        'id',
        'doi',
        'title',
        'publication_year',
        'primary_location',
        'authorships',
        'abstract_inverted_index',
      ].join(',')
    )

    try {
      const response = await fetch(url)

      if (!response.ok) {
        console.error(
          `OpenAlex search failed for "${query}": ${response.status}`
        )
        continue
      }

      const result = await response.json()

      const papers = (result.results || []).map((paper) => {
        const abstract = reconstructAbstract(
          paper.abstract_inverted_index
        )

        const relevance = calculateRelevance(
          profile,
          paper.title,
          abstract
        )

        return {
          id: paper.id,
          title: paper.title || 'Untitled research paper',
          year: paper.publication_year,
          doi: paper.doi,

          url:
            paper.primary_location?.landing_page_url ||
            paper.doi ||
            null,

          authors:
            paper.authorships?.map(
              (author) => author.author.display_name
            ) || [],

          abstract,

          searchQuery: query,
          searchQueries: [query],

          source: 'OpenAlex',

          relevance: {
            ...relevance,
            status: relevance.category,
          },
        }
      })

      allPapers.push(...papers)
    } catch (error) {
      console.error(
        `Research search failed for "${query}":`,
        error.message
      )
    }
  }

  // Deduplicate using DOI first, then normalized title.
  const paperMap = new Map()

  for (const paper of allPapers) {
    const key = getPaperKey(paper)

    if (!key) continue

    if (!paperMap.has(key)) {
      paperMap.set(key, paper)
      continue
    }

    const existingPaper = paperMap.get(key)

    existingPaper.searchQueries = [
      ...new Set([
        ...existingPaper.searchQueries,
        ...paper.searchQueries,
      ]),
    ]

    // Keep the version with the more complete abstract.
    if (
      paper.abstract.length >
      existingPaper.abstract.length
    ) {
      existingPaper.abstract = paper.abstract
    }

    // Keep the highest-quality relevance result.
    if (
      paper.relevance.relevanceScore >
      existingPaper.relevance.relevanceScore
    ) {
      existingPaper.relevance = paper.relevance
    }
  }

  const uniquePapers = [...paperMap.values()]

  uniquePapers.sort(
    (a, b) =>
      b.relevance.relevanceScore -
      a.relevance.relevanceScore
  )

  return uniquePapers.slice(0, MAX_UNIQUE_PAPERS)
}

module.exports = {
  searchResearch,
  calculateRelevance,
}