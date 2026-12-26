const calculateTimeScore = (availableTime, requiredTime) => {
  if (!availableTime || !requiredTime) {
    return {
      score: 50,
      reason: 'Time information is incomplete.',
    }
  }

  const timeMap = {
    'Less than 5 hours': 3,
    '5-10 hours': 8,
    '10-20 hours': 15,
    '20-40 hours': 30,
    '40+ hours': 50,
  }

  const available = timeMap[availableTime]

  if (!available) {
    return {
      score: 50,
      reason: 'Available time could not be interpreted.',
    }
  }

  const ratio = available / requiredTime

  let score

  if (ratio >= 1.5) score = 100
  else if (ratio >= 1) score = 80
  else if (ratio >= 0.7) score = 60
  else if (ratio >= 0.4) score = 35
  else score = 15

  return {
    score,
    reason: `${available} estimated hours available against ${requiredTime} estimated hours required.`,
  }
}

const calculateSkillScore = (userSkills, requiredSkills) => {
  if (!requiredSkills || requiredSkills.length === 0) {
    return {
      score: 70,
      reason: 'No specific skills were defined for this opportunity.',
    }
  }

  const skills = userSkills.map((skill) =>
    skill.toLowerCase().trim()
  )

  const matched = requiredSkills.filter((required) =>
    skills.some((skill) => skill.includes(required.toLowerCase()))
  )

  const score = Math.round(
    (matched.length / requiredSkills.length) * 100
  )

  return {
    score,
    reason: `${matched.length} of ${requiredSkills.length} required skills matched.`,
  }
}

const calculateTeamScore = (teamSize, workload) => {
  const teamMap = {
    Solo: 1,
    '2': 2,
    '3': 3,
    '4': 4,
    '5+': 5,
  }

  const members = teamMap[teamSize]

  if (!members || !workload) {
    return {
      score: 50,
      reason: 'Team information is incomplete.',
    }
  }

  const ratio = members / workload

  let score

  if (ratio >= 1) score = 100
  else if (ratio >= 0.75) score = 80
  else if (ratio >= 0.5) score = 60
  else score = 30

  return {
    score,
    reason: `${members} team members compared with an estimated workload of ${workload} people.`,
  }
}

const calculateResourceScore = (availableResources, requiredResources) => {
  if (!requiredResources || requiredResources.length === 0) {
    return {
      score: 70,
      reason: 'No special resources specified.',
    }
  }

  const available = (availableResources || '').toLowerCase()

  const matched = requiredResources.filter((resource) =>
    available.includes(resource.toLowerCase())
  )

  const score = Math.round(
    (matched.length / requiredResources.length) * 100
  )

  return {
    score,
    reason: `${matched.length} of ${requiredResources.length} required resources matched.`,
  }
}

const calculateAlignmentScore = (theme, ideaKeywords) => {
  if (!theme || !ideaKeywords || ideaKeywords.length === 0) {
    return {
      score: 50,
      reason: 'Insufficient information to evaluate alignment.',
    }
  }

  const themeWords = theme.toLowerCase().split(/\s+/)

  const matched = ideaKeywords.filter((keyword) =>
    themeWords.some((word) =>
      keyword.toLowerCase().includes(word)
    )
  )

  const score = Math.min(
    100,
    Math.round((matched.length / ideaKeywords.length) * 100)
  )

  return {
    score,
    reason: `${matched.length} relevant theme keywords matched.`,
  }
}

const calculateFeasibility = (idea, profile) => {
  const time = calculateTimeScore(
    profile.availableTime,
    idea.requiredTime
  )

  const skills = calculateSkillScore(
    (profile.skills || '').split(',').filter(Boolean),
    idea.requiredSkills
  )

  const team = calculateTeamScore(
    profile.teamSize,
    idea.workload
  )

  const resources = calculateResourceScore(
    profile.resources,
    idea.requiredResources
  )

  const alignment = calculateAlignmentScore(
    profile.theme,
    idea.keywords
  )

  const overallScore = Math.round(
    time.score * 0.30 +
    skills.score * 0.25 +
    team.score * 0.15 +
    resources.score * 0.15 +
    alignment.score * 0.15
  )

  let rating

  if (overallScore >= 85) {
    rating = 'Highly Feasible'
  } else if (overallScore >= 70) {
    rating = 'Feasible'
  } else if (overallScore >= 50) {
    rating = 'Moderately Feasible'
  } else {
    rating = 'Difficult'
  }

  return {
    overallScore,
    rating,

    breakdown: {
      time,
      skills,
      team,
      resources,
      alignment,
    },
  }
}

module.exports = {
  calculateFeasibility,
}