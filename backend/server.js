const express = require('express')
const cors = require('cors')

require('dotenv').config()

const profileRoutes = require('./routes/profileRoutes')
const researchRoutes = require('./routes/researchRoutes')
const app = express()
const PORT = process.env.PORT || 5000
const contextRoutes = require('./routes/contextRoutes')
const feasibilityRoutes = require('./routes/feasibilityRoutes')
const hackathonRoutes = require('./routes/hackathonRoutes')
// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to IdeaQuest API!',
    status: 'Server is running'
  })
})

app.use('/api/profile', profileRoutes)
app.use('/api/research', researchRoutes)
app.use('/api/context', contextRoutes)
app.use('/api/feasibility', feasibilityRoutes)
app.use('/api/hackathon', hackathonRoutes)
// Start server
app.listen(PORT, () => {
  console.log(`IdeaQuest backend running on port ${PORT}`)
})