const extractHackathonInfo = (researchData) => {
  if (!researchData || !Array.isArray(researchData.sources)) {
    throw new Error('Valid hackathon research data is required.')
  }

  const sources = researchData.sources

  const fields = {
    deadline: [],
    eligibility: [],
    teamSize: [],
    tracks: [],
    judgingCriteria: [],
    submissionRequirements: [],
    prizes: [],
  }

  const patterns = {
    deadline: [
      /(?:submission|application|registration)\s+(?:deadline|closes|close|ends)\s*[:\-]?\s*([^.\n]+)/gi,
      /(?:submit|submissions)\s+(?:by|before|close)\s*[:\-]?\s*([^.\n]+)/gi,
    ],

    eligibility: [
      /(?:eligibility|eligible|who can participate)\s*[:\-]?\s*([^.\n]+)/gi,
      /(?:open to|students aged|ages?)\s*([^.\n]+)/gi,
    ],

    teamSize: [
      /(?:team size|teams can be|team of)\s*[:\-]?\s*([^.\n]+)/gi,
      /(?:work alone|solo or in a team)\s*([^.\n]+)/gi,
    ],

    tracks: [
      /(?:tracks|categories|challenges)\s*[:\-]?\s*([^.\n]+)/gi,
    ],

    judgingCriteria: [
      /(?:judging criteria|evaluation criteria|judged on)\s*[:\-]?\s*([^.\n]+)/gi,
    ],

    submissionRequirements: [
      /(?:what to submit|submission requirements|deliverables)\s*[:\-]?\s*([^.\n]+)/gi,
    ],

    prizes: [
      /(?:prizes|prize pool|cash prizes)\s*[:\-]?\s*([^.\n]+)/gi,
    ],
  }

  for (const source of sources) {
    const content = source.content || ''

    for (const [field, fieldPatterns] of Object.entries(patterns)) {
      for (const pattern of fieldPatterns) {
        const matches = [...content.matchAll(pattern)]

        for (const match of matches) {
          const value = match[1]?.trim()

          if (value && value.length > 2) {
            fields[field].push({
              value,
              sourceTitle: source.title,
              sourceUrl: source.url,
              relevanceScore: source.relevanceScore,
              verificationStatus: 'Unverified',
            })
          }
        }
      }
    }
  }

  return {
    hackathonName: researchData.hackathonName,
    extractedAt: new Date().toISOString(),
    information: fields,
    sourceCount: sources.length,
    note: 'Extracted information requires source verification.',
  }
}

module.exports = { extractHackathonInfo }