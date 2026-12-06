import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { StepHeading } from '../components/ReadingUI.jsx'
import { TarotArt } from '../components/TarotArt.jsx'
import { tarotCards } from '../data/tarotCards.js'
import { restoreReading } from '../utils/reading.js'
import { ReadingContent } from './Reading.jsx'

function dateLabel(value) {
  const date = new Date(value)
  return value && Number.isFinite(date.getTime()) ? date.toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' }) : 'Date unavailable'
}

const issueMessages = {
  damaged: 'This browser could not read your saved journal. The stored data has been left untouched.',
  partial: 'Some journal data could not be read. You can still open the entries shown here.',
  unavailable: 'Browser storage is unavailable right now. Your saved readings could not be loaded.'
}

export default function Journal({ entries, issue, start }) {
  const { entryId } = useParams()
  const explored = new Set(entries.map(entry => entry.cardId)).size
  if (entryId) {
    const entry = entries.find(item => item.id === entryId)
    const card = entry && tarotCards[entry.cardId]
    return <div className="shell flow-wrap"><section className="flow-panel wide-panel">
      <Link className="text-link back-to-journal" to="/journal">← Back to journal</Link>
      <StepHeading title={card?.name ?? 'Reading unavailable'} description={entry ? dateLabel(entry.date) : 'This entry is unavailable in this browser.'} />
      {!card && issue && <p role="status" className="error">{issueMessages[issue]}</p>}
      {card && <>
        {entry.reflection.trim() && <section className="saved-reflection question-box">
          <h2>Your reflection</h2><p>{entry.reflection}</p>
        </section>}
        <ReadingContent draft={entry} reading={restoreReading(entry)} />
        <dl className="entry-notes">
          {typeof entry.startingPrompt === 'string' && entry.startingPrompt && <div><dt>Prompt you opened</dt><dd>{entry.startingPrompt}</dd></div>}
          {(entry.moods.length > 0 || entry.intensity) && <div><dt>Emotional check-in</dt>
            <dd>{[entry.moods.join(', '), entry.intensity && `Intensity ${entry.intensity}/5`].filter(Boolean).join(' · ')}</dd>
          </div>}
          <div><dt>Intention</dt><dd>{entry.intention || 'Open reading'}</dd></div>
          {entry.prompts.length > 0 && <div><dt>Selected prompts</dt><dd>{entry.prompts.join(' ')}</dd></div>}
          {entry.daily && <div><dt>Daily prompt</dt><dd>{entry.daily}</dd></div>}
          {entry.question.trim() && <div><dt>Your original question</dt><dd>{entry.question}</dd></div>}
          {entry.expression.trim() && <div><dt>What was on your mind</dt><dd>{entry.expression}</dd></div>}
        </dl>
      </>}
    </section></div>
  }
  return <div className="shell flow-wrap">
    <section className="flow-panel collection-panel">
      <StepHeading title="Your journal." description="Return to the thoughts, cards, and questions you’ve saved." />
      {issue && <p role="status" className="error">{issueMessages[issue]} <Link className="text-link" to="/settings">Open settings</Link></p>}
      {entries.length > 0 && <div className="collection-progress">
        <div><h2>Your card collection</h2><p>{explored} of {tarotCards.length} Major Arcana cards explored</p></div>
        <meter min={0} max={tarotCards.length} value={explored} aria-label="Unique Major Arcana cards saved" />
      </div>}
      {entries.length === 0 && !issue ? <div className="empty">
        <div className="completion-icon"><BookOpen size={24} /></div>
        <h2>No saved readings yet</h2>
        <p>Your readings will appear here when you save them.</p>
        <Link className="button primary" to="/reading/expression" onClick={start}>Start Your Reading <ArrowRight size={17} /></Link>
      </div> : entries.length > 0 && <ul className="journal-list">
        {entries.map(entry => {
          const card = tarotCards[entry.cardId]
          return <li key={entry.id}><Link to={`/journal/${entry.id}`}>
            <div className="collectible-art"><TarotArt card={card} orientation={entry.orientation} /></div>
            <div className="journal-summary">
              <div className="collectible-heading"><strong>{card.name}</strong><ArrowUpRight size={17} /></div>
              <time dateTime={entry.date || undefined}>{dateLabel(entry.date)} · {entry.orientation}</time>
              {entry.moods.length > 0 && <ul className="mood-tags" aria-label="Saved moods">{entry.moods.map(mood => <li key={mood}>{mood}</li>)}</ul>}
              {entry.question.trim() && <p className="collection-question">{entry.question}</p>}
              {entry.reflection.trim() && <p className="collection-excerpt">{entry.reflection}</p>}
            </div>
          </Link></li>
        })}
      </ul>}
    </section>
  </div>
}
