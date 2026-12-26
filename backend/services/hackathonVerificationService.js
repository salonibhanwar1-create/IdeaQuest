const normalizeValue = (value) => {
  return String(value || '')
    .toLowerCase()
    .replace(/[.,:;!?()[\]"]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const getSourceAuthority = (finding) => {
  const sourceType = finding.sourceType || 'third_party'

  const authorityMap = {
    organizer_domain: 4,
    official_platform_listing: 3,
    user_provided_candidate: 2,
    third_party: 1,
  }

  return {
    sourceType,
    authorityLevel: authorityMap[sourceType] || 1,
  }
}

const verifyHackathonInfo = (extractedData) => {
  if (!extractedData || !extractedData.information) {
    throw new Error('Valid extracted hackathon information is required.')
  }

  const verifiedInformation = {}

  for (const [field, findings] of Object.entries(
    extractedData.information
  )) {
    const groupedFindings = {}

    for (const finding of findings) {
      if (!finding.value || !finding.sourceUrl) continue

      const normalizedValue = normalizeValue(finding.value)

      if (!normalizedValue) continue

      if (!groupedFindings[normalizedValue]) {
        groupedFindings[normalizedValue] = []
      }

      groupedFindings[normalizedValue].push(finding)
    }

    const groups = Object.values(groupedFindings)

    const verifiedGroups = groups.map((group) => {
      const uniqueSources = [
        ...new Map(
          group.map((item) => [
            item.sourceUrl,
            item,
          ])
        ).values(),
      ]

      const sourceDetails = uniqueSources.map((item) => {
        const authority = getSourceAuthority(item)

        return {
          title: item.sourceTitle,
          url: item.sourceUrl,
          sourceType: authority.sourceType,
          authorityLevel: authority.authorityLevel,
        }
      })

      const highestAuthority = Math.max(
        ...sourceDetails.map((source) => source.authorityLevel)
      )

      let status = 'Unverified'

      if (uniqueSources.length >= 2) {
        status = 'Supported by multiple sources'
      }

      if (highestAuthority >= 3) {
        status = 'Supported by an official-source candidate'
      }

      return {
        value: group[0].value,
        sources: sourceDetails,
        sourceCount: uniqueSources.length,
        highestAuthority,
        verificationStatus: status,
      }
    })

    const hasConflict = verifiedGroups.length > 1

    verifiedInformation[field] = {
      findings: verifiedGroups,
      hasConflict,
      conflictStatus: hasConflict
        ? 'Conflicting information found'
        : 'No conflict detected',
    }
  }

  return {
    hackathonName: extractedData.hackathonName,
    verifiedAt: new Date().toISOString(),
    information: verifiedInformation,
    note:
      'Source authority and multi-source support are indicators of reliability, not proof of factual accuracy. Conflicting findings require review.',
  }
}

module.exports = { verifyHackathonInfo }