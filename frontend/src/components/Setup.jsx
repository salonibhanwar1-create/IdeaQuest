import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Setup() {
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    hackathonName: '',
    theme: '',
    challenge: '',
    deadline: '',
    teamSize: '',
    skills: '',
    experience: '',
    interests: '',
    availableTime: '',
    preferredTech: '',
    resources: '',
  })

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleContinue = (e) => {
    e.preventDefault()
    setStep(2)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.theme.trim()) {
      alert('Please enter a hackathon theme.')
      setStep(1)
      return
    }

    setLoading(true)

    try {
      // Send the complete profile to the research discovery pipeline.
      const response = await fetch(
        'http://localhost:5000/api/research/discover',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Research discovery failed.'
        )
      }

      // Pass the complete research results to the Results page.
      navigate('/results', {
        state: {
          data: result.data,
          profile: formData,
        },
      })
    } catch (error) {
      console.error('IdeaQuest error:', error)

      alert(
        error.message ||
          'Something went wrong. Please check your backend connection.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="setup-page">
      <div className="setup-container">

        {/* HEADER */}
        <div className="setup-header">
          <h1>Let's discover something worth building.</h1>
          <p>
            Tell IdeaQuest about your hackathon and your capabilities.
          </p>
        </div>

        {/* PROGRESS */}
        <div className="setup-progress">
          <div className={`progress-step ${step >= 1 ? 'active' : ''}`}>
            <span>1</span>
            <p>Hackathon Details</p>
          </div>

          <div className="progress-line"></div>

          <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
            <span>2</span>
            <p>Your Profile</p>
          </div>
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <form onSubmit={handleContinue} className="setup-form">

            <div className="form-section-heading">
              <h2>About the Hackathon</h2>
              <p>Give us some information about the event.</p>
            </div>

            <div className="form-group">
              <label>Hackathon Name</label>
              <input
                type="text"
                name="hackathonName"
                placeholder="e.g. GenHacks 2026"
                value={formData.hackathonName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Hackathon Theme *</label>
              <input
                type="text"
                name="theme"
                placeholder="e.g. AI, Sustainability, Healthcare"
                value={formData.theme}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Problem Statement / Challenge</label>
              <textarea
                name="challenge"
                placeholder="Describe the hackathon challenge..."
                value={formData.challenge}
                onChange={handleChange}
                rows="4"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Submission Deadline</label>
                <input
                  type="date"
                  name="deadline"
                  value={formData.deadline}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Team Size</label>
                <select
                  name="teamSize"
                  value={formData.teamSize}
                  onChange={handleChange}
                >
                  <option value="">Select team size</option>
                  <option value="Solo">Solo</option>
                  <option value="2">2 members</option>
                  <option value="3">3 members</option>
                  <option value="4">4 members</option>
                  <option value="5+">5+ members</option>
                </select>
              </div>
            </div>

            <button type="submit" className="setup-button">
              Continue →
            </button>
          </form>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="setup-form">

            <div className="form-section-heading">
              <h2>Tell us about yourself</h2>
              <p>
                We'll use your skills and constraints to find realistic
                opportunities.
              </p>
            </div>

            <div className="form-group">
              <label>Your Skills</label>
              <input
                type="text"
                name="skills"
                placeholder="e.g. HTML, CSS, React, Python"
                value={formData.skills}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Experience Level</label>
              <select
                name="experience"
                value={formData.experience}
                onChange={handleChange}
              >
                <option value="">Select your experience</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="form-group">
              <label>Areas of Interest</label>
              <input
                type="text"
                name="interests"
                placeholder="e.g. AI, Education, Finance, Social Impact"
                value={formData.interests}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Available Time</label>
              <select
                name="availableTime"
                value={formData.availableTime}
                onChange={handleChange}
              >
                <option value="">Select available time</option>
                <option value="Less than 5 hours">Less than 5 hours</option>
                <option value="5-10 hours">5-10 hours</option>
                <option value="10-20 hours">10-20 hours</option>
                <option value="20-40 hours">20-40 hours</option>
                <option value="40+ hours">40+ hours</option>
              </select>
            </div>

            <div className="form-group">
              <label>Preferred Technologies</label>
              <input
                type="text"
                name="preferredTech"
                placeholder="e.g. React, Node.js, Python"
                value={formData.preferredTech}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Available Resources</label>
              <textarea
                name="resources"
                placeholder="e.g. Laptop, APIs, cloud credits, datasets..."
                value={formData.resources}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="back-button"
                onClick={() => setStep(1)}
                disabled={loading}
              >
                ← Back
              </button>

              <button
                type="submit"
                className="setup-button"
                disabled={loading}
              >
                {loading
                  ? 'Researching opportunities...'
                  : 'Discover Opportunities →'}
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  )
}

export default Setup