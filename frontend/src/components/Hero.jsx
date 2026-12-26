import Constellation from './Constellation'
import { Link } from 'react-router-dom'
function Hero() {
  return (
    <section className="hero">
        <Constellation />
      <div className="hero-content">
        <p className="hero-tag">✦ YOUR NEXT BIG IDEA STARTS HERE</p>
        

        <h1>
          Don't just build.
          <br />
          <span>Build something that matters.</span>
        </h1>

        <p className="hero-description">
          Discover real-world problems, explore researched opportunities,
          and find a project worth building.
        </p>

        <Link to="/setup" className="hero-button">
  Explore opportunities ↗
</Link>
      </div>
    </section>
  )
}

export default Hero