import { useEffect, useRef, useState } from 'react'
import { HeartHandshake, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import BirthChartComparison from '../components/BirthChartComparison.jsx'
import { StepHeading } from '../components/ReadingUI.jsx'
import { birthInstant, localDateString } from '../utils/birthChart.js'
import { readBirthProfiles, removeBirthProfile, saveBirthProfile } from '../utils/birthProfiles.js'
import '../relationships.css'

const defaultZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
const zoneLabels = { 'Asia/Katmandu': 'Kathmandu · Asia', 'Asia/Calcutta': 'Kolkata · Asia', 'Europe/Kiev': 'Kyiv · Europe' }
const supportedZones = Intl.supportedValuesOf?.('timeZone') ??
  ['America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Shanghai', 'Asia/Tokyo', 'Australia/Sydney']
const zones = Array.from(new Set(['UTC', defaultZone, ...supportedZones]))
  .map(id => ({ id, label: zoneLabels[id] ?? id.split('/').reverse().join(' · ').replaceAll('_', ' ') }))
  .sort((a, b) => a.label.localeCompare(b.label, 'en'))

function initialProfiles() {
  try { return { records: readBirthProfiles(), readFailed: false } }
  catch { return { records: [], readFailed: true } }
}

export default function Relationships() {
  const [{ records, readFailed }, setProfiles] = useState(initialProfiles)
  const [selectedId, setSelectedId] = useState('')
  const [editor, setEditor] = useState(null)
  const [message, setMessage] = useState('')
  const [ambiguous, setAmbiguous] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const confirmDelete = useRef(null)
  const panel = useRef(null)

  useEffect(() => {
    panel.current.querySelector('[data-page-heading]')?.focus({ preventScroll: true })
  }, [])

  const self = records.find(record => record.kind === 'self')
  const friends = records.filter(record => record.kind === 'friend')
  const friend = friends.find(record => record.id === selectedId) ?? friends[0]

  function edit(kind, profile) {
    setMessage('')
    setAmbiguous(Boolean(profile?.occurrence))
    setEditor(profile ?? { kind, name: '', date: '', time: '', timeZone: defaultZone, occurrence: '' })
  }

  function change(event) {
    const { name, value } = event.target
    setMessage('')
    const timingChanged = ['date', 'time', 'timeZone'].includes(name)
    if (timingChanged) setAmbiguous(false)
    setEditor(current => ({ ...current, ...(timingChanged ? { occurrence: '' } : {}), [name]: value }))
  }

  function save(event) {
    event.preventDefault()
    const name = editor.name.trim()
    if (!name) { setMessage('Enter a name or nickname.'); return }
    try {
      birthInstant(editor)
    } catch (error) {
      setAmbiguous(error.cause === 'ambiguous')
      setMessage(error.message)
      return
    }
    try {
      const profile = { ...editor, name, id: editor.id ?? crypto.randomUUID() }
      const next = saveBirthProfile(profile)
      setProfiles({ records: next, readFailed: false })
      if (profile.kind === 'friend') setSelectedId(profile.id)
      setEditor(null)
      setMessage('')
    } catch {
      setMessage('This browser couldn’t save the profile. Your details are still in the form.')
    }
  }

  function askToRemove(profile) {
    setDeleting(profile)
    confirmDelete.current.showModal()
  }

  function remove() {
    try {
      const next = removeBirthProfile(deleting.id)
      setProfiles({ records: next, readFailed: false })
      if (editor?.id === deleting.id) setEditor(null)
      setMessage('')
    } catch {
      setMessage('This browser couldn’t remove the profile. Try again when storage is available.')
    }
    confirmDelete.current.close()
  }

  return <div className="shell flow-wrap"><section className="flow-panel relationship-panel" ref={panel}>
    <Link className="text-link back-to-journal" to="/">← Back to home</Link>
    <StepHeading title="Compare birth charts." description="Look at how two charts meet. Bring a friend, a partner, or someone you’re curious to understand better." />
    <p className="chart-note">Use a nickname and only add details you have permission to use. Profiles stay in this browser.</p>
    {readFailed && <p className="error" role="alert">Saved profiles could not be read. The original data has been left in place.</p>}

    <div className="birth-profile-grid">
      <section className="birth-profile">
        <h2>Your details</h2>
        {self ? <><p>{self.name}</p>
          <div className="profile-actions">
            <button type="button" className="text-link" onClick={() => edit('self', self)}>Edit your details</button>
            <button type="button" className="text-link" onClick={() => askToRemove(self)}>Remove your profile</button>
          </div>
        </> : <button type="button" className="text-link" onClick={() => edit('self')}><Plus size={16} aria-hidden="true" /> Add your birth details</button>}
      </section>
      <section className="birth-profile">
        <h2>Someone to compare with</h2>
        {friend && <>
          <label className="sr-only" htmlFor="friend-select">Friend to compare</label>
          <select id="friend-select" value={friend.id} onChange={event => setSelectedId(event.target.value)}>
            {friends.map(person => <option key={person.id} value={person.id}>{person.name}</option>)}
          </select>
          <div className="profile-actions">
            <button type="button" className="text-link" onClick={() => edit('friend', friend)}>Edit friend</button>
            <button type="button" className="text-link" onClick={() => askToRemove(friend)}>Remove friend</button>
          </div>
        </>}
        <button type="button" className="text-link" onClick={() => edit('friend')}><Plus size={16} aria-hidden="true" /> Add a friend</button>
      </section>
    </div>

    {editor && <form className="birth-editor" onSubmit={save} aria-labelledby="birth-form-title">
      <h2 id="birth-form-title">{editor.kind === 'self' ? 'Your birth profile' : 'Friend’s birth profile'}</h2>
      <div className="birth-fields">
        <div><label htmlFor="birth-name">Name or nickname</label><input autoFocus id="birth-name" name="name" value={editor.name} onChange={change} maxLength={48} required autoComplete="off" /></div>
        <div><label htmlFor="birth-date">Birth date</label><input id="birth-date" name="date" type="date" min="1900-01-01" max={localDateString()} value={editor.date} onChange={change} required /></div>
        <div><label htmlFor="birth-time">Local birth time <small>Optional</small></label><input id="birth-time" name="time" type="time" value={editor.time} onChange={change} aria-describedby="time-hint" /></div>
        <div><label htmlFor="birth-zone">Birth time zone</label><select id="birth-zone" name="timeZone" value={editor.timeZone} onChange={change} aria-describedby="time-hint">
          {zones.map(zone => <option key={zone.id} value={zone.id}>{zone.label}</option>)}
        </select></div>
        {ambiguous && <div><label htmlFor="birth-occurrence">Which occurrence of this hour?</label>
          <select id="birth-occurrence" name="occurrence" value={editor.occurrence} onChange={change} required>
            <option value="">Choose an occurrence</option><option value="earlier">Earlier occurrence</option><option value="later">Later occurrence</option>
          </select>
        </div>}
      </div>
      <p className="chart-note" id="time-hint">Choose the time zone at the place of birth. If the time is unknown, leave it blank.</p>
      {message && <p className="error" role="alert">{message}</p>}
      <div className="actions-right">
        <button className="text-link" type="button" onClick={() => { setEditor(null); setMessage('') }}>Cancel</button>
        <button className="button primary" type="submit">Save profile</button>
      </div>
    </form>}
    {!editor && message && <p className="error" role="alert">{message}</p>}

    {self && friend ? <BirthChartComparison self={self} friend={friend} />
      : <div className="chart-placeholder"><HeartHandshake size={19} aria-hidden="true" /><p>Add both profiles to see the charts together.</p></div>}

    <dialog ref={confirmDelete} aria-labelledby="remove-profile-title">
      <h2 id="remove-profile-title">Remove this birth profile?</h2>
      <p>The saved birth details for {deleting?.name} will be removed from this browser.</p>
      <div className="actions-right">
        <button className="text-link" type="button" autoFocus onClick={() => confirmDelete.current.close()}>Cancel</button>
        <button className="button danger" type="button" onClick={remove}><Trash2 size={16} aria-hidden="true" /> Remove profile</button>
      </div>
    </dialog>
  </section></div>
}
