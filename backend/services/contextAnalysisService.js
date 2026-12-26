const calculateTimeRemaining = (deadline) => {
  if (!deadline) {
    return {
      days: null,
      status: 'Unknown',
      message: 'Deadline not provided',
    }
  }

  const deadlineDate = new Date(`${deadline}T23:59:59`)
  const now = new Date()

  const difference = deadlineDate.getTime() - now.getTime()

  if (Number.isNaN(deadlineDate.getTime())) {
    return {
      days: null,
      status: 'Invalid',
      message: 'Invalid deadline',
    }
  }

  if (difference <= 0) {
    return {
      days: 0,
      status: 'Expired',
      message: 'The submission deadline has passed',
    }
  }

  const days = Math.ceil(
    difference / (1000 * 60 * 60 * 24)
  )

  return {
    days,
    status: 'Active',
    message: `${days} days remaining`,
  }
}

const analyseParticipant = (profile) => {
  const experience = profile.experience || 'Not specified'

  const teamSize = profile.teamSize || 'Not specified'

  const availableTime = profile.availableTime || 'Not specified'

  const skills = profile.skills
    ? profile.skills.split(',').map((skill) => skill.trim())
    : []

  return {
    experience,
    teamSize,
    availableTime,
    skills,
    interests: profile.interests || '',
    preferredTech: profile.preferredTech || '',
    resources: profile.resources || '',
  }
}

const analyseHackathon = (profile) => {
  return {
    name: profile.hackathonName || 'Unnamed Hackathon',
    theme: profile.theme || '',
    challenge: profile.challenge || '',
    deadline: profile.deadline || null,
    timeRemaining: calculateTimeRemaining(profile.deadline),
  }
}

const analyseContext = (profile) => {
  const hackathon = analyseHackathon(profile)
  const participant = analyseParticipant(profile)

  return {
    hackathon,
    participant,

    contextCreatedAt: new Date().toISOString(),
  }
}

module.exports = {
  calculateTimeRemaining,
  analyseParticipant,
  analyseHackathon,
  analyseContext,
}