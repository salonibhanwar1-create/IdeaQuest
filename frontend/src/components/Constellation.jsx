import './Constellation.css'

const positions = [
  { x: 150, y: 120 },
  { x: 350, y: 75 },
  { x: 560, y: 145 },
  { x: 790, y: 90 },
  { x: 250, y: 300 },
  { x: 470, y: 270 },
  { x: 700, y: 350 },
  { x: 870, y: 250 },
  { x: 100, y: 420 },
  { x: 580, y: 460 },
  { x: 350, y: 460 },
  { x: 920, y: 450 },
  { x: 75, y: 250 },
  { x: 460, y: 180 },
  { x: 740, y: 490 },
  { x: 850, y: 160 },
  { x: 300, y: 190 },
  { x: 640, y: 75 },
  { x: 950, y: 350 },
  { x: 140, y: 510 },
]

// Decorative stars distributed across the universe
const backgroundStars = Array.from(
  { length: 100 },
  (_, index) => {
    const seed = index + 1

    return {
      x: (seed * 137.5) % 1000,
      y: (seed * 83.7 + (seed % 7) * 19) % 570,
      size: 0.8 + (seed % 4) * 0.35,
      delay: `${-(seed % 9) * 0.6}s`,
      opacity: 0.35 + (seed % 5) * 0.12,
    }
  }
)

function Constellation({
  opportunities = [],
  selectedId,
  onSelect,
  isZooming = false,
}) {
  if (!opportunities.length) {
    return (
      <div className="constellation-empty">
        <div className="empty-star">✦</div>
        <h3>No opportunities discovered yet</h3>
        <p>Try exploring another research topic.</p>
      </div>
    )
  }

  const stars = opportunities.map((opportunity, index) => ({
    ...opportunity,
    id: opportunity.id ?? `opportunity-${index}`,
    position: positions[index % positions.length],
    index,
  }))

  const selectedStar = stars.find(
    (star) => star.id === selectedId
  )

  const zoomScale = 1.8

  const translateX = selectedStar
    ? 500 - selectedStar.position.x * zoomScale
    : 0

  const translateY = selectedStar
    ? 285 - selectedStar.position.y * zoomScale
    : 0

  const sceneTransform = selectedStar
    ? `translate(${translateX}px, ${translateY}px) scale(${zoomScale})`
    : 'translate(0px, 0px) scale(1)'

  return (
    <div
      className={`constellation-wrapper ${
        isZooming ? 'constellation-zooming' : ''
      }`}
    >
      <div className="constellation-top-label">
        <span>✦ OPPORTUNITY MAP</span>
        <span>{opportunities.length} DISCOVERED</span>
      </div>

      <div className="constellation-toolbar">
        <span>EXPLORE THE UNIVERSE</span>
      </div>

      <svg
        className="constellation"
        viewBox="0 0 1000 570"
        role="group"
        aria-label="Interactive opportunity constellation"
      >
        <defs>
          <radialGradient id="universeStarGlow">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#d8c9ff" />
            <stop
              offset="100%"
              stopColor="#8b5cf6"
              stopOpacity="0"
            />
          </radialGradient>

          <radialGradient id="nebulaPurple">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="nebulaBlue">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="nebulaCyan">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
          </radialGradient>

          <filter id="nebulaBlur">
            <feGaussianBlur stdDeviation="35" />
          </filter>
        </defs>

        <g
          className="constellation-scene"
          style={{ transform: sceneTransform }}
        >
          {/* NEBULA BACKGROUND */}

          <g className="galaxy-nebula" filter="url(#nebulaBlur)">
            <ellipse
              cx="170"
              cy="270"
              rx="240"
              ry="180"
              fill="url(#nebulaPurple)"
            />

            <ellipse
              cx="520"
              cy="300"
              rx="280"
              ry="190"
              fill="url(#nebulaBlue)"
            />

            <ellipse
              cx="850"
              cy="180"
              rx="250"
              ry="190"
              fill="url(#nebulaCyan)"
            />

            <ellipse
              cx="650"
              cy="500"
              rx="240"
              ry="130"
              fill="url(#nebulaPurple)"
            />

            <ellipse
              cx="100"
              cy="520"
              rx="200"
              ry="120"
              fill="url(#nebulaBlue)"
            />
          </g>

          {/* BACKGROUND STARFIELD */}

          <g className="background-stars">
            {backgroundStars.map((star, index) => (
              <circle
                key={`background-${index}`}
                className="background-star"
                cx={star.x}
                cy={star.y}
                r={star.size}
                style={{
                  animationDelay: star.delay,
                  opacity: star.opacity,
                }}
              />
            ))}
          </g>

          {/* OPPORTUNITY CONSTELLATION LINES */}

          <g className="constellation-lines">
            {stars.slice(1).map((star, index) => {
              const previous = stars[index]

              return (
                <line
                  key={`line-${star.id}`}
                  x1={previous.position.x}
                  y1={previous.position.y}
                  x2={star.position.x}
                  y2={star.position.y}
                />
              )
            })}
          </g>

          {/* OPPORTUNITY STARS */}

          <g className="opportunity-stars">
            {stars.map((star) => {
              const isSelected = selectedId === star.id

              return (
                <g
                  key={star.id}
                  className={`constellation-star ${
                    isSelected ? 'selected' : ''
                  }`}
                  transform={`translate(${star.position.x}, ${star.position.y})`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Explore opportunity ${star.index + 1}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelect(star)}
                  onKeyDown={(event) => {
                    if (
                      event.key === 'Enter' ||
                      event.key === ' '
                    ) {
                      event.preventDefault()
                      onSelect(star)
                    }
                  }}
                >
                  <circle
                    className="universe-star-glow"
                    r="15"
                    fill="url(#universeStarGlow)"
                  />

                  <circle
                    className="universe-star-core"
                    r="2.5"
                  />

                  <circle
                    className="opportunity-hit-area"
                    r="20"
                  />

                  <text
                    className="star-label"
                    x="15"
                    y="-15"
                  >
                    Opportunity {star.index + 1}
                  </text>
                </g>
              )
            })}
          </g>

          {/* A FEW BRIGHT DISTANT STARS */}

          <g className="distant-flares">
            {[ 
              { x: 110, y: 90 },
              { x: 430, y: 420 },
              { x: 820, y: 390 },
              { x: 900, y: 80 },
            ].map((star, index) => (
              <g
                key={`flare-${index}`}
                transform={`translate(${star.x}, ${star.y})`}
                className="distant-flare"
              >
                <path d="M0 -7 L1.5 -1.5 L7 0 L1.5 1.5 L0 7 L-1.5 1.5 L-7 0 L-1.5 -1.5 Z" />
              </g>
            ))}
          </g>
        </g>
      </svg>

      <div className="constellation-hint">
        ✦ Select a connected star to explore its opportunity
      </div>
    </div>
  )
}

export default Constellation