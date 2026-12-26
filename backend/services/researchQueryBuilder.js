const MAX_QUERIES = 8

const cleanValue = (value) => {
  if (typeof value !== 'string') return ''

  return value.trim().replace(/\s+/g, ' ')
}

const splitValues = (value) => {
  if (Array.isArray(value)) {
    return value
      .map(cleanValue)
      .filter(Boolean)
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map(cleanValue)
      .filter(Boolean)
  }

  return []
}

const buildResearchQueries = (profile) => {
  if (!profile || typeof profile !== 'object') {
    throw new Error('A valid participant profile is required.')
  }

  const theme = cleanValue(profile.theme)
  const challenge = cleanValue(profile.challenge)

  const skills = splitValues(profile.skills)
  const interests = splitValues(profile.interests)
  const preferredTech = splitValues(profile.preferredTech)

  const experience = cleanValue(profile.experience)

  const technologyContext = [
    ...new Set([...skills, ...preferredTech]),
  ].slice(0, 4)

  const interestContext = [
    ...new Set(interests),
  ].slice(0, 3)

  const queries = []

  const addQuery = (query) => {
    const cleaned = cleanValue(query)

    if (
      cleaned &&
      !queries.some(
        (existing) =>
          existing.toLowerCase() === cleaned.toLowerCase()
      )
    ) {
      queries.push(cleaned)
    }
  }

  // 1. Core hackathon research
  if (theme) {
    addQuery(`${theme} research and applications`)
  }

  // 2. Specific hackathon challenge
  if (challenge) {
    addQuery(`${challenge} research and technological approaches`)
  }

  // 3. Technology-focused research
  technologyContext.forEach((technology) => {
    if (theme) {
      addQuery(`${technology} applications in ${theme}`)
    } else {
      addQuery(`${technology} recent research and applications`)
    }
  })

  // 4. Interest-based research
  interestContext.forEach((interest) => {
    addQuery(`${interest} emerging technologies and applications`)
  })

  // 5. Emerging trends
  if (theme) {
    addQuery(`emerging technologies in ${theme}`)
  }

  // 6. Research limitations and opportunities
  if (theme) {
    addQuery(`${theme} limitations and future research directions`)
  }

  // Experience is retained as context for future feasibility analysis.
  // It does not determine research quality or relevance.
  const metadata = {
    experience: experience || 'Not specified',
    generatedQueryCount: Math.min(queries.length, MAX_QUERIES),
  }

  return {
    queries: queries.slice(0, MAX_QUERIES),
    metadata,
  }
}

module.exports = { buildResearchQueries }