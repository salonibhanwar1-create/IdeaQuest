const receiveProfile = (req, res) => {
  const userData = req.body

  console.log('New IdeaQuest Profile Received:')
  console.log(userData)

  res.status(200).json({
    success: true,
    message: 'Profile received successfully!',
    data: userData
  })
}

module.exports = { receiveProfile }