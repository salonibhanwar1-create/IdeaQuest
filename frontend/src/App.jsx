import { Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import Hero from './components/Hero'
import HowItWorks from './components/HowItWorks'
import Setup from './components/Setup'
import Results from './Results'

import './App.css'

function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <HowItWorks />
    </>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/setup" element={<Setup />} />
      <Route path="/results" element={<Results />} />
    </Routes>
  )
}

export default App