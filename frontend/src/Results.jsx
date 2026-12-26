import { useLocation, Link } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import Constellation from './components/Constellation'
import './Results.css'

function Results() {
  const location = useLocation()

  const data = location.state?.data || {}

  const opportunities =
    data.opportunities ||
    location.state?.opportunities ||
    location.state?.problems ||
    []

  const profile = location.state?.profile || {}

  const [selectedOpportunity, setSelectedOpportunity] = useState(null)
  const [showDetails, setShowDetails] = useState(false)
  const [transitionStage, setTransitionStage] = useState('idle')

  const timers = useRef([])

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  useEffect(() => {
    return () => clearTimers()
  }, [])

  const schedule = (callback, delay) => {
    const timer = setTimeout(callback, delay)
    timers.current.push(timer)
  }

  const handleSelect = (opportunity) => {
    if (transitionStage !== 'idle') return

    clearTimers()

    setSelectedOpportunity(opportunity)
    setTransitionStage('zooming')

    // Zoom into the selected star
    schedule(() => {
      setTransitionStage('flash')
    }, 750)

    // Reveal the opportunity page
    schedule(() => {
      setShowDetails(true)
      setTransitionStage('revealing')
    }, 1150)

    // Fade away the white transition
    schedule(() => {
      setTransitionStage('idle')
    }, 1900)
  }

  const handleBack = () => {
    clearTimers()

    setTransitionStage('returning')

    schedule(() => {
      setShowDetails(false)
    }, 450)

    schedule(() => {
      setSelectedOpportunity(null)
      setTransitionStage('idle')
    }, 1100)
  }

  const opportunity = selectedOpportunity

  return (
    <div className={`universe-page ${showDetails ? 'detail-mode' : ''}`}>

      <div
        className={`universe-flash ${
          transitionStage !== 'idle' ? transitionStage : ''
        }`}
      />

      <header className="universe-header">
        <Link to="/" className="universe-logo">
          IdeaQuest<span>.</span>
        </Link>

        <div className="universe-header-right">
          <span>{profile.hackathonName || 'Your Hackathon'}</span>

          {!showDetails && (
            <Link to="/setup" className="universe-new-search">
              New Discovery ↗
            </Link>
          )}
        </div>
      </header>

      <main className="universe-main">

        {!showDetails ? (

          <>
            <section className="universe-intro">
              <p className="universe-eyebrow">
                ✦ YOUR DISCOVERY IS READY
              </p>

              <h1>
                Your Opportunity
                <span> Universe.</span>
              </h1>

              <p>
                Every star represents a possibility worth exploring.
                Select one and travel into your next idea.
              </p>
            </section>

            <section className="universe-map-section">

              <div className="universe-map-heading">
                <div>
                  <span className="universe-section-label">
                    ✦ DISCOVERED POSSIBILITIES
                  </span>

                  <h2>Explore your universe</h2>
                </div>

                <span className="universe-count">
                  {opportunities.length} STARS DISCOVERED
                </span>
              </div>

              <Constellation
                opportunities={opportunities}
                selectedId={selectedOpportunity?.id}
                onSelect={handleSelect}
                isZooming={transitionStage === 'zooming' ||
                  transitionStage === 'flash'}
              />

            </section>

            <p className="universe-bottom-note">
              ✧ Your next big idea might be just one star away.
            </p>
          </>

        ) : (

          <section className="opportunity-detail-page">

            <button
              className="back-universe-button"
              onClick={handleBack}
            >
              ← Return to Universe
            </button>

            <div className="detail-hero">
              <p className="universe-eyebrow">
                ✦ YOU DISCOVERED AN OPPORTUNITY
              </p>

              <h1>
                {opportunity?.problem || 'Research opportunity'}
              </h1>

              <span className="detail-category">
                {opportunity?.evidenceType || 'Research signal'}
              </span>
            </div>

            <div className="detail-card">

              <section>
                <span className="detail-label">
                  THE OPPORTUNITY
                </span>

                <p className="detail-description">
                  {opportunity?.problem ||
                    'Opportunity description unavailable.'}
                </p>
              </section>

              <div className="detail-divider" />

              <section>
                <span className="detail-label">
                  RESEARCH SIGNAL
                </span>

                <p>
                  {opportunity?.signalType?.join(', ') ||
                    'Research signal'}
                </p>
              </section>

              <div className="detail-divider" />

              <section>
                <span className="detail-label">
                  RESEARCH EVIDENCE
                </span>

                <h3>
                  {opportunity?.source?.paperTitle ||
                    'Source information unavailable'}
                </h3>

                <p>
                  Publication year:{' '}
                  {opportunity?.source?.paperYear ||
                    'Not available'}
                </p>

                {opportunity?.source?.paperUrl && (
                  <a
                    href={opportunity.source.paperUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="research-source-link"
                  >
                    Explore Original Research ↗
                  </a>
                )}
              </section>

              <div className="detail-divider" />

              <section>
                <span className="detail-label">
                  VALIDATION STATUS
                </span>

                <p>
                  {opportunity?.confidence || 'Unverified'}
                </p>
              </section>

              <div className="detail-disclaimer">
                This is an automatically extracted research signal,
                not a confirmed market opportunity. Further
                investigation and validation are required.
              </div>

            </div>

          </section>

        )}

      </main>
    </div>
  )
}

export default Results