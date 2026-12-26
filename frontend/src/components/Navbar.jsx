import { Link } from 'react-router-dom'

function Navbar() {
  return (
    <nav>
      <Link to="/" className="logo">
        IdeaQuest<span>.</span>
      </Link>

      <div className="nav-links">
        <a href="/#how-it-works">How it works</a>
        <a href="/#about">About</a>
      </div>
    </nav>
  )
}

export default Navbar