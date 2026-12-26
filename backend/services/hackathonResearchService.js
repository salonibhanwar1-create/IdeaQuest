// ============================================
// IDEAQUEST - HACKATHON RESEARCH SERVICE
// ============================================


// Words that don't help identify an event
const IGNORED_WORDS = [
  'hackathon',
  'hackathons',
  'competition',
  'challenge',
  'event',
  'the',
  '2026',
  '2027',
]


// Recognized event hosting platforms
const EVENT_PLATFORMS = [
  'devpost.com',
]


// ============================================
// 1. TEXT NORMALIZATION
// ============================================

const normalize = (text = '') => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}


// ============================================
// 2. EXTRACT MEANINGFUL EVENT WORDS
// ============================================

const getMeaningfulWords = (name) => {
  return normalize(name)
    .split(/\s+/)
    .filter(
      (word) =>
        word.length > 1 &&
        !IGNORED_WORDS.includes(word)
    )
}


// ============================================
// 3. VALIDATE USER-PROVIDED URL
// ============================================

const validateOfficialUrl = (url) => {
  if (!url) {
    return null
  }

  try {
    const parsedUrl = new URL(url)

    if (
      parsedUrl.protocol !== 'https:' &&
      parsedUrl.protocol !== 'http:'
    ) {
      throw new Error('Only HTTP and HTTPS URLs are allowed.')
    }

    return {
      url: parsedUrl.href,
      hostname: parsedUrl.hostname.toLowerCase(),
    }

  } catch (error) {
    throw new Error(
      `Invalid official hackathon URL: ${error.message}`
    )
  }
}


// ============================================
// 4. CALCULATE EVENT RELEVANCE
// ============================================

const calculateRelevance = (
  hackathonName,
  result
) => {
  const title = normalize(result.title)
  const url = normalize(result.url)
  const content = normalize(result.content)

  const words = getMeaningfulWords(hackathonName)

  if (words.length === 0) {
    return {
      score: 0,
      matchedWords: [],
      exactMatch: false,
    }
  }

  const matchedTitleWords = words.filter(
    (word) => title.includes(word)
  )

  const matchedUrlWords = words.filter(
    (word) => url.includes(word)
  )

  const matchedContentWords = words.filter(
    (word) => content.includes(word)
  )

  const exactMatch =
    title.includes(normalize(hackathonName)) ||
    url.includes(normalize(hackathonName))

  const titleCoverage =
    matchedTitleWords.length / words.length

  const urlCoverage =
    matchedUrlWords.length / words.length

  const contentCoverage =
    matchedContentWords.length / words.length

  let score = 0

  score += titleCoverage * 50
  score += urlCoverage * 25
  score += contentCoverage * 25

  if (exactMatch) {
    score = Math.max(score, 90)
  }

  return {
    score: Math.min(100, Math.round(score)),

    matchedWords: [
      ...new Set([
        ...matchedTitleWords,
        ...matchedUrlWords,
        ...matchedContentWords,
      ]),
    ],

    exactMatch,
  }
}


// ============================================
// 5. EXTRACT DOMAIN
// ============================================

const getHostname = (url) => {
  try {
    return new URL(url).hostname.toLowerCase()
  } catch {
    return ''
  }
}


// ============================================
// 6. CHECK CONFIGURED ORGANIZER DOMAINS
// ============================================

const isConfiguredOfficialDomain = (hostname) => {
  const configuredDomains = (
    process.env.OFFICIAL_HACKATHON_DOMAINS || ''
  )
    .split(',')
    .map((domain) => domain.trim().toLowerCase())
    .filter(Boolean)

  return configuredDomains.some(
    (domain) =>
      hostname === domain ||
      hostname.endsWith(`.${domain}`)
  )
}


// ============================================
// 7. CLASSIFY SOURCE AUTHORITY
// ============================================

const classifySource = (
  result,
  userProvidedDomain
) => {
  const hostname = getHostname(result.url)

  // A domain supplied by the user is a candidate.
  // It is not automatically considered verified.

  if (
    userProvidedDomain &&
    hostname === userProvidedDomain
  ) {
    return {
      sourceType: 'user_provided_candidate',
      authorityLevel: 'candidate',
      authorityLabel: 'User-provided official link',
      verificationStatus:
        'Candidate source. Ownership and authenticity require verification.',
    }
  }

  // Explicitly configured organizer domains

  if (isConfiguredOfficialDomain(hostname)) {
    return {
      sourceType: 'organizer_domain',
      authorityLevel: 'primary',
      authorityLabel: 'Configured organizer domain',
      verificationStatus:
        'Domain is configured as organizer-owned. Confirm ownership independently.',
    }
  }

  // Recognize event-specific Devpost pages.
  // Do not require an exact title match.

  const isDevpostEventPage =
    hostname.endsWith('.devpost.com') &&
    hostname !== 'devpost.com'

  if (isDevpostEventPage) {
    return {
      sourceType: 'official_platform_listing',
      authorityLevel: 'primary_candidate',
      authorityLabel: 'Event listing on Devpost',
      verificationStatus:
        'Hosted on Devpost. Confirm the event and organizer identity.',
    }
  }

  // Other websites

  if (hostname) {
    return {
      sourceType: 'third_party',
      authorityLevel: 'secondary',
      authorityLabel: 'Independent third-party source',
      verificationStatus:
        'Not established as an official event source.',
    }
  }

  return {
    sourceType: 'unknown',
    authorityLevel: 'unknown',
    authorityLabel: 'Unknown source',
    verificationStatus:
      'Source domain could not be identified.',
  }
}


// ============================================
// 8. PERFORM TAVILY SEARCH
// ============================================

const performSearch = async (
  query,
  officialDomain = null
) => {
  const requestBody = {
    query,
    max_results: 15,
    search_depth: 'advanced',
    include_answer: false,
  }

  // If the user provided an official link,
  // search specifically within its domain.

  if (officialDomain) {
    requestBody.include_domains = [officialDomain]
  }

  const response = await fetch(
    'https://api.tavily.com/search',
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.TAVILY_API_KEY}`,
      },

      body: JSON.stringify(requestBody),
    }
  )

  if (!response.ok) {
    throw new Error(
      `Tavily API error: ${response.status}`
    )
  }

  const data = await response.json()

  return data.results || []
}


// ============================================
// 9. MAIN HACKATHON RESEARCH FUNCTION
// ============================================

const searchHackathon = async (
  hackathonName,
  officialUrl = null
) => {
  try {

    // Validate hackathon name

    if (
      !hackathonName ||
      !hackathonName.trim()
    ) {
      throw new Error(
        'Hackathon name is required.'
      )
    }

    // Validate API key

    if (!process.env.TAVILY_API_KEY) {
      throw new Error(
        'TAVILY_API_KEY is missing from environment variables.'
      )
    }

    // Validate optional official URL

    const validatedUrl =
      validateOfficialUrl(officialUrl)

    const officialDomain =
      validatedUrl?.hostname || null

    // Main search query

    const query =
      `"${hackathonName}" official hackathon website rules deadline eligibility team size tracks judging criteria`

    // General event research

    const generalResults = await performSearch(query)

    // Search specifically within user-provided domain

    let officialDomainResults = []

    if (officialDomain) {
      const domainQuery =
        `"${hackathonName}" rules deadline eligibility tracks`

      officialDomainResults = await performSearch(
        domainQuery,
        officialDomain
      )
    }

    // Combine search results

    const allResults = [
      ...generalResults,
      ...officialDomainResults,
    ]

    // Remove duplicate URLs

    const uniqueResults = [
      ...new Map(
        allResults.map((result) => [
          result.url,
          result,
        ])
      ).values(),
    ]

    // Calculate relevance and classify sources

    const analysedResults = uniqueResults.map(
      (result) => {

        const relevance = calculateRelevance(
          hackathonName,
          result
        )

        const sourceClassification = classifySource(
          {
            ...result,
            relevance,
          },
          officialDomain
        )

        return {
          title: result.title,
          url: result.url,
          content: result.content,

          relevanceScore: relevance.score,
          matchedWords: relevance.matchedWords,
          exactMatch: relevance.exactMatch,

          ...sourceClassification,
        }
      }
    )

    // Filter unrelated results

    const relevantResults = analysedResults
      .filter((result) =>
        result.relevanceScore >= 45
      )

    // Sort by authority and then relevance

    const authorityPriority = {
      primary: 1,
      primary_candidate: 2,
      candidate: 3,
      secondary: 4,
      unknown: 5,
    }

    relevantResults.sort((a, b) => {

      const authorityDifference =
        authorityPriority[a.authorityLevel] -
        authorityPriority[b.authorityLevel]

      if (authorityDifference !== 0) {
        return authorityDifference
      }

      return b.relevanceScore - a.relevanceScore
    })

    // Final response

    return {

      hackathonName,

      userProvidedOfficialUrl:
        validatedUrl?.url || null,

      userProvidedDomain:
        officialDomain,

      totalResultsFound:
        allResults.length,

      uniqueResultsFound:
        uniqueResults.length,

      relevantSources:
        relevantResults.length,

      filteredOut:
        uniqueResults.length - relevantResults.length,

      primarySources:
        relevantResults.filter(
          (source) =>
            source.authorityLevel === 'primary'
        ).length,

      primaryCandidates:
        relevantResults.filter(
          (source) =>
            source.authorityLevel === 'primary_candidate'
        ).length,

      secondarySources:
        relevantResults.filter(
          (source) =>
            source.authorityLevel === 'secondary'
        ).length,

      sources: relevantResults,

      researchedAt:
        new Date().toISOString(),

      note:
        'Event relevance and source authority are assessed separately. A user-provided URL is a candidate source, not automatic proof of official ownership.',

    }

  } catch (error) {

    console.error(
      'Hackathon research error:',
      error.message
    )

    throw error
  }
}


module.exports = {
  searchHackathon,
}