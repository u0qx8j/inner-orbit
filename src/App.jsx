import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { MotionConfig, useReducedMotion } from 'framer-motion'
import { Header, Navigation } from './components/Brand.jsx'
import { StepHeading } from './components/ReadingUI.jsx'
import Home from './pages/Home.jsx'
import Reading from './pages/Reading.jsx'
import Journal from './pages/Journal.jsx'
import Settings from './pages/Settings.jsx'
import { beginJourney, expressionPath, hasDraftContent, newDraft, readDraft, resumablePaths, writeDraft } from './utils/draft.js'
import { clearJournal, readJournal, readPreferences, saveEntry, writePreferences } from './utils/storage.js'

const Relationships = lazy(() => import('./pages/Relationships.jsx'))

export default function App() {
  const [initialSession] = useState(readDraft)
  const [draft, setDraft] = useState(() => initialSession?.draft ?? newDraft())
  const [{ entries, issue }, setJournal] = useState(readJournal)
  const [draftStorageAvailable, setDraftStorageAvailable] = useState(true)
  const [preferences, setPreferences] = useState(readPreferences)
  const systemMotion = useReducedMotion()
  const reducedMotion = preferences.motion === 'reduce' || Boolean(systemMotion)
  const location = useLocation()
  const navigate = useNavigate()
  const previousPath = useRef(location.pathname)
  const main = useRef(null)
  const lastStep = useRef(initialSession?.path ?? expressionPath)
  const restartDialog = useRef(null)
  const pendingJourney = useRef(null)
  const hasInput = hasDraftContent(draft)

  useEffect(() => {
    if (resumablePaths.includes(location.pathname)) lastStep.current = location.pathname
    else if (location.pathname === expressionPath || location.pathname === '/reading') lastStep.current = expressionPath
    if (previousPath.current !== location.pathname) {
      window.scrollTo(0, 0)
      main.current.querySelector('[data-page-heading]')?.focus({ preventScroll: true })
      previousPath.current = location.pathname
    }
  }, [location.pathname])

  useEffect(() => {
    try {
      writeDraft(draft, lastStep.current)
      setDraftStorageAvailable(true)
    } catch {
      setDraftStorageAvailable(false)
    }
  }, [draft, location.pathname])

  useEffect(() => {
    const sync = () => { setJournal(readJournal()); setPreferences(readPreferences()) }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function reset() {
    lastStep.current = expressionPath
    setDraft(newDraft())
  }
  function openJourney(journey, date) {
    const next = beginJourney(journey, date)
    lastStep.current = next.path
    setDraft(next.draft)
    if (location.pathname === next.path) {
      window.scrollTo(0, 0)
      requestAnimationFrame(() => main.current.querySelector('[data-page-heading]')?.focus({ preventScroll: true }))
    } else navigate(next.path)
  }
  function chooseJourney(journey, date) {
    if (!hasInput) { openJourney(journey, date); return }
    pendingJourney.current = { journey, date }
    restartDialog.current.showModal()
  }
  function start(event, journey = '') {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    chooseJourney(journey)
  }
  function restart() {
    restartDialog.current.close()
    const { journey, date } = pendingJourney.current
    openJourney(journey, date)
  }
  function update(patch) { setDraft(current => ({ ...current, ...patch })) }
  function save({ deck, ...entry }, interpretation) {
    const date = new Date().toISOString()
    setJournal(saveEntry({ ...entry, date, reading: interpretation }))
  }
  function setPreference(patch) {
    const next = { ...preferences, ...patch }
    writePreferences(next)
    setPreferences(next)
  }
  function clear() { clearJournal(); setJournal(readJournal()) }

  const readingPath = resumablePaths.includes(location.pathname) ? location.pathname : lastStep.current
  const reading = <Reading draft={draft} key={draft.id} start={start} update={update} save={save} finish={reset}
    reducedMotion={reducedMotion} draftStorageAvailable={draftStorageAvailable} />
  const titles = { '/journal': 'Journal', '/settings': 'Settings', '/relationships': 'Compare birth charts' }
  const pageTitle = titles[location.pathname] ?? (location.pathname.startsWith('/journal/') ? 'Saved reading' : 'Reading')

  useEffect(() => {
    document.title = location.pathname === '/' ? 'INNER ORBIT — A little space for yourself' : `${pageTitle} · INNER ORBIT`
  }, [location.pathname, pageTitle])

  return <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>
    <div className="app" data-reduced={reducedMotion}>
      <a href="#main-content" className="skip-link" onClick={event => {
        event.preventDefault()
        main.current.focus()
        main.current.scrollIntoView()
      }}>Skip to main content</a>
      <Header />
      <main id="main-content" tabIndex={-1} ref={main}>
        <Routes>
          <Route path="/" element={<Home entries={entries} preferences={preferences} chooseJourney={chooseJourney} resume={hasInput || readingPath !== expressionPath ? readingPath : ''} />} />
          <Route path="/reading" element={reading} />
          <Route path="/reading/:step" element={reading} />
          <Route path="/journal" element={<Journal entries={entries} issue={issue} start={start} />} />
          <Route path="/journal/:entryId" element={<Journal entries={entries} issue={issue} start={start} />} />
          <Route path="/settings" element={<Settings preferences={preferences} setPreference={setPreference} clear={clear} entryCount={entries.length} issue={issue} />} />
          <Route path="/relationships" element={<Suspense fallback={<div className="shell flow-wrap" role="status">Loading birth charts…</div>}><Relationships /></Suspense>} />
          <Route path="*" element={<div className="shell flow-wrap"><section className="flow-panel"><StepHeading title="Page not found."/><Link className="button primary" to="/">Return Home</Link></section></div>} />
        </Routes>
      </main>
      <Navigation readingPath={readingPath} />
      <dialog ref={restartDialog} aria-labelledby="restart-title" aria-describedby="restart-description">
        <h2 id="restart-title">Start a new reading?</h2>
        <p id="restart-description">Starting over will discard this unfinished reading.</p>
        <div className="actions-right">
          <button className="text-link" autoFocus type="button" onClick={() => restartDialog.current.close()}>Keep my draft</button>
          <button className="button danger" type="button" onClick={restart}>Start over</button>
        </div>
      </dialog>
    </div>
  </MotionConfig>
}
