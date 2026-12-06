import { ArrowRight, ArrowUpRight, Clock3, HeartHandshake, Orbit, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { HeroArt, TarotArt } from '../components/TarotArt.jsx'
import { journeys, todayGuidance } from '../data/journeys.js'
import { tarotCards } from '../data/tarotCards.js'

const startingPoints = [
  ['selfDiscovery', Sparkles],
  ['relationship', HeartHandshake]
]

export default function Home({ entries, preferences, chooseJourney, resume }) {
  const today = new Date()
  const { cardId, prompt } = todayGuidance(today)
  const dailyCard = tarotCards[cardId]
  const recent = entries.slice(0, 3)
  return <div className="shell home">
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow"><Sparkles size={15} /> {preferences.name ? `Welcome, ${preferences.name}` : 'WELCOME TO INNER ORBIT'}</p>
        <h1 tabIndex={-1} data-page-heading>A little space<br />for <em>yourself.</em></h1>
        <p className="hero-description">Take a breath and explore what’s on your mind with a gentle tarot reading.</p>
        <div className="hero-actions">
          <Link className="button primary" to={resume || '/reading/expression'}>{resume ? 'Continue Your Reading' : 'Start Your Journey'} <ArrowRight size={18} /></Link>
          {!resume && <span className="duration"><Clock3 size={14} /> 3–5 min</span>}
        </div>
        <Link className="hero-chart-card" to="/relationships" aria-labelledby="home-chart-title" aria-describedby="home-chart-description">
          <span className="hero-chart-icon"><Orbit size={22} strokeWidth={1.5} aria-hidden="true" /></span>
          <div>
            <h2 id="home-chart-title">Compare birth charts</h2>
            <p id="home-chart-description">Add a friend and see how your charts meet.</p>
          </div>
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <HeroArt />
    </section>
    <section className="daily-feature" aria-labelledby="daily-title">
      <div className="daily-art"><TarotArt card={dailyCard} /></div>
      <div>
        <h2 className="eyebrow" id="daily-title"><Sparkles size={14} /> Today’s card · {dailyCard.name}</h2>
        <p className="daily-prompt">{prompt}</p>
        <button type="button" className="text-link" onClick={() => chooseJourney('daily', today)}>Sit with this card <ArrowUpRight size={15} /></button>
      </div>
    </section>
    <section className="journey-section" aria-labelledby="journey-title">
      <div className="gallery-heading"><h2 id="journey-title">What’s been on your mind?</h2></div>
      <div className="journey-grid">
        {startingPoints.map(([id, Icon]) => <button type="button" className="journey-option" key={id} onClick={() => chooseJourney(id)}>
          <span className="journey-icon"><Icon size={18} aria-hidden="true" /></span>
          <span className="journey-copy"><strong>{journeys[id].question}</strong><span>{journeys[id].description}</span></span>
          <ArrowRight size={18} aria-hidden="true" />
        </button>)}
      </div>
    </section>
    <section className="home-recent">
      <div className="gallery-heading"><h2>Recently explored</h2><Link className="text-link" to="/journal">Open your journal <ArrowUpRight size={15} /></Link></div>
      {recent.length > 0 ? <ul className="recent-gallery">
        {recent.map(entry => <li key={entry.id}><Link to={`/journal/${entry.id}`}>
          <TarotArt card={tarotCards[entry.cardId]} orientation={entry.orientation} />
          <span><strong>{tarotCards[entry.cardId].name}</strong>{entry.date && <time dateTime={entry.date}>{new Date(entry.date).toLocaleDateString('en', { month: 'long', day: 'numeric' })}</time>}</span>
          <ArrowUpRight size={17} />
        </Link></li>)}
      </ul> : <p>Your saved cards will find a home here.</p>}
    </section>
  </div>
}
