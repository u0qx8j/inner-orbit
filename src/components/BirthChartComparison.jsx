import { useMemo } from 'react'
import { Sparkles } from 'lucide-react'
import { birthChart, planetNames, relationshipAspects, zodiacSigns } from '../utils/birthChart.js'

function point(longitude, radius) {
  const radians = (longitude * Math.PI) / 180
  return { left: `${50 - radius * Math.cos(radians)}%`, top: `${50 + radius * Math.sin(radians)}%` }
}

function ChartWheel({ first, second, selfName, friendName }) {
  return <figure className="chart-figure">
    <div className="zodiac-wheel" aria-hidden="true">
      {zodiacSigns.map(([name, glyph], index) =>
        <span key={name} className="zodiac-mark" style={point(index * 30 + 15, 44)}>{glyph}</span>
      )}
      {[first, second].map((chart, index) => Object.entries(chart).map(([planet, position]) =>
        position && <span key={`${index}-${planet}`} className={`planet-dot ${index === 0 ? 'chart-self' : 'chart-friend'}`}
          title={`${index === 0 ? selfName : friendName} · ${planet}: ${position.sign}`}
          style={point(position.longitude, index === 0 ? 33 : 24)} />
      ))}
    </div>
    <figcaption><span><i className="chart-self" />{selfName}</span><span><i className="chart-friend" />{friendName}</span></figcaption>
  </figure>
}

function displayPosition(position) {
  return position ? `${position.sign} ${position.degree.toFixed(1)}°` : 'Time needed'
}

function aspectLabel(aspect) {
  return `${aspect.first} ${aspect.name.toLowerCase()} ${aspect.second}`
}

export default function BirthChartComparison({ self, friend }) {
  const charts = useMemo(() => {
    try {
      const first = birthChart(self)
      const second = birthChart(friend)
      return { first, second, aspects: relationshipAspects(first, second) }
    } catch {
      return null
    }
  }, [self, friend])

  if (!charts) return <p className="error" role="status">One chart couldn’t be calculated. Check the birth details in both profiles.</p>
  const { first, second, aspects } = charts
  const highlights = [...new Set(aspects.map(aspect => aspect.name))]
    .slice(0, 3).map(name => aspects.find(aspect => aspect.name === name))

  return <section className="chart-results" aria-labelledby="chart-results-title">
    <div className="chart-section-heading">
      <h2 id="chart-results-title">Your charts together</h2>
      <p>Tropical zodiac · Geocentric planetary positions</p>
    </div>
    <div className="chart-comparison">
      <ChartWheel first={first} second={second} selfName={self.name} friendName={friend.name} />
      <table className="chart-table" aria-label="Side-by-side planetary placements">
        <thead><tr><th scope="col">Planet</th><th scope="col">{self.name}</th><th scope="col">{friend.name}</th></tr></thead>
        <tbody>{planetNames.map(planet => <tr key={planet}>
          <th scope="row">{planet}</th><td>{displayPosition(first[planet])}</td><td>{displayPosition(second[planet])}</td>
        </tr>)}</tbody>
      </table>
    </div>
    {(!self.time || !friend.time) && <p className="chart-note">For a profile without a birth time, other planets are estimated at local noon. The Moon is left out of that chart and its comparisons.</p>}
    <div className="chart-section-heading">
      <h2>How you might connect</h2>
      <p>These are symbolic conversation starters. Your experiences and choices shape how you relate.</p>
    </div>
    {aspects.length === 0 ? <p className="chart-note">No close angles appeared between the personal planets. You can still use the placements above to start a conversation.</p>
      : <>
        <div className="aspect-cards">
          {highlights.map(aspect => <article className="aspect-card" key={aspect.name}>
            <p className="eyebrow"><Sparkles size={14} aria-hidden="true" /> {aspect.theme}</p>
            <h3>{aspectLabel(aspect)}</h3>
            <p>Consider {aspect.lens}.</p>
            <p>{aspect.reading}</p>
          </article>)}
        </div>
        <details className="story-chapter chart-aspects">
          <summary>All matching angles ({aspects.length})</summary>
          <table className="chart-table" aria-label="Compatibility aspects">
            <thead><tr><th scope="col">{self.name} · {friend.name}</th><th scope="col">Angle</th><th scope="col">Orb</th></tr></thead>
            <tbody>{aspects.map(aspect => <tr key={`${aspect.first}-${aspect.second}`}>
              <th scope="row">{aspectLabel(aspect)}</th><td>{aspect.distance.toFixed(1)}°</td><td>{aspect.deviation.toFixed(1)}°</td>
            </tr>)}</tbody>
          </table>
        </details>
      </>}
  </section>
}
