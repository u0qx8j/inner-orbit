import { useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, BookOpen, Check, ChevronDown, Feather, Leaf, LockKeyhole, Shuffle, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { CardBack, TarotArt } from '../components/TarotArt.jsx'
import { Actions, Choices, MoodOrbs, StepHeading } from '../components/ReadingUI.jsx'
import { journeys } from '../data/journeys.js'
import { intentions, prompts } from '../data/options.js'
import { tarotCards } from '../data/tarotCards.js'
import { makeReading } from '../utils/reading.js'
import { revealCard, shuffleDeck } from '../utils/drawCard.js'
import { reflectionGuide } from '../utils/guidedReflection.js'
import { journalSaveMessage } from '../utils/storage.js'

const steps = ['expression', 'check-in', 'intention', 'draw', 'result', 'reflection']
const names = ['Personal expression', 'Emotional check-in', 'Your intention', 'Draw a card', 'Your reading', 'Personal reflection']
const route = step => '/reading/' + step
const intensityLabels = { 1: '1, mild', 5: '5, very intense' }

function Draw({ draft, update, reducedMotion }) {
  const [shuffling, setShuffling] = useState(false)
  const card = tarotCards[draft.cardId]
  function reshuffle() {
    setShuffling(!reducedMotion)
    update({ deck: shuffleDeck() })
  }
  return <>
    <StepHeading title="Choose a card." description={card ? 'Take a moment to look at the card you drew.' : 'Take a breath, then choose one of the three cards.'} />
    <div className="draw-table" data-shuffling={shuffling} data-picked={Boolean(card)}>
      {draft.deck.slice(0, 3).map((id, index) => {
        const selected = card?.id === id
        return <motion.button type="button" key={index} className={`draw-card ${selected ? 'revealed' : ''}`} style={{ '--slot': index - 1 }}
          aria-label={selected ? `${card.name}, ${draft.orientation}` : `Draw card ${index + 1}`}
          aria-disabled={Boolean(card) || shuffling} tabIndex={card && !selected ? -1 : undefined}
          onClick={() => { if (!card && !shuffling) update(revealCard(id)) }}
          animate={shuffling ? {
            x: [0, (1 - index) * 44, (index - 1) * 15, 0],
            y: [0, index === 1 ? 16 : -12, 5, 0],
            rotate: [(index - 1) * 8, (1 - index) * 14, 0, (index - 1) * 8]
          } : { x: 0, y: selected ? -6 : 0, rotate: selected ? 0 : (index - 1) * 8 }}
          transition={{ duration: reducedMotion ? 0 : 0.55 }}
          onAnimationComplete={() => { if (index === 2 && shuffling) setShuffling(false) }}>
          <span className="draw-float"><span className="flip-inner">
            <span className="flip-back"><CardBack /></span>
            <span className="flip-front">{selected && <TarotArt card={card} orientation={draft.orientation} />}</span>
          </span></span>
        </motion.button>
      })}
    </div>
    <div className="draw-controls">
      <p className="draw-result" role="status" aria-atomic="true">{card && <><strong>{card.name}</strong> <span>{draft.orientation}</span></>}</p>
      {!card && <button className="text-link" type="button" disabled={shuffling} onClick={reshuffle}><Shuffle size={16} /> {shuffling ? 'Shuffling…' : 'Shuffle cards'}</button>}
    </div>
    <Actions back={route('intention')} next={card ? route('result') : undefined} label="Read My Card" />
  </>
}

function ReflectionGuide({ guide, choice, onChoose, followUp }) {
  const selected = guide.options.find(option => option.id === choice)?.label ?? ''
  return <section className="reflection-guide" aria-labelledby="reflection-guide-title">
    <h3 id="reflection-guide-title">Take a closer look <small>Optional</small></h3>
    <p>{guide.prompt}</p>
    <Choices label="Which direction feels right to explore?" options={guide.options.map(option => option.label)} value={selected} single
      onChange={label => onChoose(guide.options.find(option => option.label === label)?.id ?? '')} />
    <div aria-live="polite" aria-atomic="true">
      {followUp && <div className="reflection-follow-up"><Feather size={16} aria-hidden="true" /><span>{followUp.question}</span></div>}
    </div>
  </section>
}

export function ReadingContent({ draft, reading, story = false, guide, onChoose }) {
  const card = tarotCards[draft.cardId]
  const chapters = [
    ['Traditional meaning', `${reading.meaning} ${reading.symbolism}`, BookOpen],
    ['A reflection for you', reading.reflection, Sparkles, reading.basis],
    ['A question to sit with', reading.question, Feather],
    ['A gentle action', reading.action, Leaf]
  ]
  return <div className={`reading-content ${story ? 'reading-story' : ''}`}>
    <div className="result-visual">
      <TarotArt card={card} orientation={draft.orientation} />
      <span className="orientation">{draft.orientation}</span>
      <p className="keywords">{reading.keywords.join(' · ')}</p>
    </div>
    <div className="result-text">
      {reading.reconstructed && <p>The original interpretation is incomplete. Missing sections were filled in using your saved context.</p>}
      {chapters.map(([title, content, Icon, basis], index) => {
        const body = <><p>{content}</p>{basis && <p>{basis}</p>}
          {index === 1 && reading.additionalPerspectives.map(perspective => <div key={perspective.label}>
            <p><strong>Another perspective on {perspective.label}</strong></p>
            <p>{perspective.text}</p><p>{perspective.basis}</p>
          </div>)}
          {index === 1 && guide && <ReflectionGuide guide={guide} choice={draft.reflectionChoice} onChoose={onChoose} followUp={reading.followUp} />}
          {index === 2 && !story && reading.followUp && <div className="saved-follow-up">
            <h3>Your follow-up · {reading.followUp.label}</h3><p>{reading.followUp.question}</p>
          </div>}
        </>
        return story ? <details key={title} open={index === (guide ? 1 : 0)} className={`story-chapter ${index === 2 ? 'question-box' : ''}`}>
          <summary><Icon size={16} aria-hidden="true" /><h2>{title}</h2><ChevronDown className="chapter-chevron" size={17} aria-hidden="true" /></summary>
          {body}
        </details>
        : <section key={title} className={index === 2 ? 'question-box' : undefined}>
          <h2>{title}</h2>{body}
        </section>
      })}
    </div>
  </div>
}

export default function Reading({ draft, update, start, save, finish, reducedMotion, draftStorageAvailable }) {
  const { step = 'expression' } = useParams()
  const navigate = useNavigate()
  const completion = useLocation().state?.completion
  const [error, setError] = useState('')
  const discardDialog = useRef(null)
  const index = steps.indexOf(step)
  const card = tarotCards[draft.cardId]
  const journey = journeys[draft.journey]
  const daily = draft.journey === 'daily'
  const starterQuestion = draft.startingPrompt || journey?.question
  const go = stepName => navigate(route(stepName))

  function complete(keep) {
    try {
      if (keep) save(draft, reading)
      setError('')
      finish()
      navigate(route('complete'), { state: { completion: keep ? 'saved' : 'skipped' } })
    } catch (storageError) {
      setError(journalSaveMessage(storageError))
    }
  }

  if (step === 'complete') {
    if (!completion) return <Navigate to="/" replace />
    return <div className="flow-wrap shell"><section className="flow-panel completion">
      <span className="completion-icon save-confirmation"><Check size={28} /></span>
      <StepHeading title={completion === 'saved' ? 'Your moment is saved.' : 'Thank you for taking a moment.'}
        description={completion === 'saved' ? 'You can return to this reflection in your journal. Take what resonates and leave the rest.' : 'This reading wasn’t saved. Take what resonates and leave the rest.'} />
      <div className="completion-actions">
        <Link className="button primary" to={completion === 'saved' ? '/journal' : '/'}>{completion === 'saved' ? 'Open My Journal' : 'Back to Home'} <ArrowRight size={17} /></Link>
        {completion === 'saved' && <Link className="text-link" to="/">Back to Home</Link>}
      </div>
    </section></div>
  }

  if (index < 0) return <Navigate to="/reading/expression" replace />
  if (daily && index < 4) return <Navigate to="/reading/result" replace />
  if (index >= 4 && !card) return <div className="shell flow-wrap"><section className="flow-panel">
    <StepHeading title="Choose a card to continue." description="Your card gives the reading a starting point." />
    <Link className="button primary" to={route('draw')}>Choose a Card <ArrowRight size={17} /></Link>
  </section></div>
  const reading = card && makeReading(draft)
  const guide = step === 'result' && reflectionGuide(draft, reading.focus.topic)
  const expressionLength = step === 'expression' ? Array.from(draft.expression).length : 0
  const progress = daily ? index - 3 : index + 1
  const total = daily ? 2 : steps.length
  const focusChoices = <Choices label="Reading intention" options={Object.keys(intentions)} value={draft.intention} onChange={value => update({ intention: value })} single />

  return <div className="shell flow-wrap">
    <div className="flow-progress">
      <div><span>Step {progress} of {total} · {daily && step === 'result' ? 'Today’s card' : names[index]}</span>
        {!daily && <Link className="text-link" to={route('expression')} onClick={event => start(event, draft.journey)}>Restart reading</Link>}
      </div>
      <progress aria-label="Reading progress" value={progress} max={total} />
    </div>
    <section key={step} className={`flow-panel reading-panel ${step === 'result' || step === 'draw' ? 'wide-panel' : ''}`}>
      {!draftStorageAvailable && <p className="error" role="status">This browser could not keep your draft through a refresh. You can continue in this tab for now.</p>}
      {step === 'expression' && <>
        <StepHeading title={starterQuestion ?? "What's been on your mind lately?"} description={journey?.prompt ?? 'You don’t have to explain everything perfectly. Start wherever you are.'} />
        {draft.daily && <blockquote className="inline-prompt">{draft.daily}</blockquote>}
        <label className="field-label" htmlFor="expression">What would you like to write down? <small>Optional</small></label>
        <textarea id="expression" aria-describedby="expression-privacy expression-count" value={draft.expression} onChange={event => update({ expression: event.target.value })}
          placeholder="A moment that stayed with you, a thought you keep returning to, or a few words about today." />
        <p id="expression-count" className="scale-label">{expressionLength.toLocaleString('en')} {expressionLength === 1 ? 'character' : 'characters'}</p>
        <p className="field-label">Choose any prompts that fit <small>Optional</small></p>
        <Choices label="Optional prompts" options={journey?.prompts ?? prompts} value={draft.prompts} onChange={value => update({ prompts: value })} />
        <p id="expression-privacy" className="private-note"><LockKeyhole size={14} /> Write, choose prompts, or leave both blank. Your draft stays in this tab when storage is available.</p>
        <Actions next={route('check-in')} skip={!draft.expression.trim() && !draft.prompts.length ? () => go('check-in') : undefined} />
      </>}
      {step === 'check-in' && <>
        <StepHeading title="How are you feeling right now?" description="It's okay if you don't know." />
        <p className="field-label">Choose any feelings that fit <small>Optional</small></p>
        <MoodOrbs value={draft.moods} onChange={value => update({ moods: value })} />
        <p className="field-label">How intense does it feel? <small>Optional</small></p>
        <Choices label="Intensity from 1 to 5" options={['1', '2', '3', '4', '5']} optionLabels={intensityLabels} value={draft.intensity} onChange={value => update({ intensity: value })} single />
        <div className="scale-label"><span>1 · Mild</span><span>5 · Very intense</span></div>
        <Actions back={route('expression')} next={route('intention')} skip={!draft.moods.length && !draft.intensity ? () => go('intention') : undefined} />
      </>}
      {step === 'intention' && <>
        <StepHeading title={starterQuestion ? 'Anything you’d like to ask?' : 'What would you like to explore?'} description={starterQuestion ? 'You can bring your own question or go straight to the cards.' : 'Choose a direction for your reading, or see what the card brings to mind.'} />
        {!starterQuestion && focusChoices}
        <label className="field-label" htmlFor="question">Bring your own question <small>Optional</small></label>
        <textarea className="short-textarea" id="question" value={draft.question} onChange={event => update({ question: event.target.value })} placeholder="What would you like to give some thought to?" />
        {starterQuestion && <details className="story-chapter optional-focus">
          <summary>{draft.intention ? 'Change your focus' : 'Add a focus'} <small>Optional</small></summary>
          {focusChoices}
        </details>}
        <Actions back={route('check-in')} next={route('draw')} label="Choose a Card" skip={!draft.intention && !draft.question ? () => go('draw') : undefined} />
      </>}
      {step === 'draw' && <Draw draft={draft} update={update} reducedMotion={reducedMotion} />}
      {step === 'result' && <>
        <StepHeading title={card.name} eyebrow={daily ? 'Today’s card' : undefined} description={daily ? 'Come back to this card and prompt whenever you want a quiet moment today.' : 'The card offers symbolism for reflection. Your selections and simple word matches help shape the prompts.'} />
        <ReadingContent draft={draft} reading={reading} story guide={guide} onChoose={reflectionChoice => update({ reflectionChoice })} />
        {daily && <blockquote className="inline-prompt daily-reading-prompt"><Feather size={18} /> {draft.daily}</blockquote>}
        {(draft.expression.trim() || draft.question.trim()) && <details className="story-chapter entry-notes">
          <summary>Your original words</summary>
          <dl>
            {draft.expression.trim() && <div><dt>What was on your mind</dt><dd>{draft.expression}</dd></div>}
            {draft.question.trim() && <div><dt>Your original question</dt><dd>{draft.question}</dd></div>}
          </dl>
        </details>}
        <Actions back={daily ? '/' : route('draw')} next={route('reflection')} label="Take a Moment" />
      </>}
      {step === 'reflection' && <>
        <StepHeading title="Take a moment for yourself." description="Write down anything you’d like to remember about this reading." />
        <blockquote className="inline-prompt"><Feather size={18} /> {daily ? draft.daily : (reading.followUp?.question ?? reading.question)}</blockquote>
        <label className="field-label" htmlFor="reflection">Your reflection <small>Optional</small></label>
        <textarea id="reflection" aria-describedby="reflection-privacy" value={draft.reflection} onChange={event => update({ reflection: event.target.value })} placeholder="What came up for you?" />
        <p id="reflection-privacy" className="private-note"><LockKeyhole size={14} /> Saving keeps this reading and any notes in your journal on this browser.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <Actions back={route('result')} label="Save My Moment" onNext={() => complete(true)} skip={() => {
          if (draft.expression.trim() || draft.question.trim() || draft.reflection.trim()) discardDialog.current.showModal()
          else complete(false)
        }} skipLabel="Finish without saving" />
        <dialog ref={discardDialog} aria-labelledby="discard-title" aria-describedby="discard-description">
          <h2 id="discard-title">Finish without saving?</h2>
          <p id="discard-description">This will discard the reading and what you wrote in this draft.</p>
          <div className="actions-right">
            <button type="button" className="text-link" autoFocus onClick={() => discardDialog.current.close()}>Keep writing</button>
            <button type="button" className="button danger" onClick={() => complete(false)}>Discard and finish</button>
          </div>
        </dialog>
      </>}
    </section>
  </div>
}
