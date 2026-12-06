import { useRef, useState } from 'react'
import { LockKeyhole, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { StepHeading } from '../components/ReadingUI.jsx'

export default function Settings({ preferences, setPreference, clear, entryCount, issue }) {
  const dialog = useRef(null)
  const [status, setStatus] = useState('')
  function update(patch) {
    try {
      setPreference(patch)
      setStatus('Preferences saved.')
    } catch {
      setStatus('Browser storage is unavailable. Your preference couldn’t be saved.')
    }
  }

  function erase() {
    try { clear(); setStatus('Your journal has been cleared.'); dialog.current.close() }
    catch { dialog.current.close(); setStatus('Your journal couldn’t be cleared. Try again when browser storage is available.') }
  }

  return <div className="shell flow-wrap"><section className="flow-panel">
    <StepHeading title="Make it yours." description="Set up INNER ORBIT in a way that feels comfortable." />
    <section className="settings-group">
      <h2>Preferences</h2>
      <label htmlFor="nickname">Name for your welcome message <small>Optional</small></label>
      <input id="nickname" maxLength={50} value={preferences.name} onChange={event => update({ name: event.target.value })} autoComplete="off" />
      <label htmlFor="motion">Animation</label>
      <select id="motion" value={preferences.motion} onChange={event => update({ motion: event.target.value })}>
        <option value="system">Follow my device setting</option><option value="reduce">Reduce motion</option>
      </select>
    </section>
    <section className="settings-group"><h2><LockKeyhole size={18} /> Your privacy</h2>
      <p>Your journal is stored locally in this browser. It is not synchronized across devices. Clearing this site’s browser data removes saved readings. Private browsing may remove them when the session ends.</p>
      <p>An unfinished reading is kept in the current tab for refresh recovery when browser storage is available. Starting over or finishing removes that draft.</p>
      <p>Birth profiles are also stored in this browser. <Link className="text-link" to="/relationships">Manage birth profiles</Link></p>
    </section>
    <section className="settings-group"><h2>Journal data</h2>
      <p>Permanently remove all saved readings from this browser.</p>
      {(issue === 'damaged' || issue === 'partial') && <p>Some journal data could not be read. Clearing it also removes any readable entries.</p>}
      <button type="button" className="button danger" disabled={!entryCount && issue !== 'damaged' && issue !== 'partial'} onClick={() => dialog.current.showModal()}><Trash2 size={16} /> Clear local journal data</button>
    </section>
    <p className="status" role="status">{status}</p>
    <dialog ref={dialog} aria-labelledby="clear-title">
      <h2 id="clear-title">Clear your journal?</h2>
      <p>This permanently removes your saved readings from this browser.</p>
      <div className="actions-right"><button className="text-link" autoFocus onClick={() => dialog.current.close()}>Cancel</button><button className="button danger" onClick={erase}>Clear journal</button></div>
    </dialog>
  </section></div>
}
