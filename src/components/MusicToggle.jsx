import { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'

const preferenceKey = 'inner-orbit:music'
const track = import.meta.env.BASE_URL + 'audio/quiet-orbit.mp3'

function readMusicPreference() {
  try {
    return localStorage.getItem(preferenceKey) !== 'off'
  } catch {
    return true
  }
}

function playMusic(player, setStatus) {
  if (!player.paused) return
  if (!player.getAttribute('src')) player.src = track
  else if (player.error) player.load()
  player.volume = 0.4
  player.play().catch(error => {
    if (error.name === 'NotAllowedError') setStatus('waiting')
    else if (error.name !== 'AbortError') setStatus('unavailable')
  })
}

export default function MusicToggle() {
  const audio = useRef(null)
  const toggle = useRef(null)
  const [enabled, setEnabled] = useState(readMusicPreference)
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!enabled) return
    const player = audio.current
    function resumeAfterInteraction(event) {
      if (event.isTrusted && !toggle.current?.contains(event.target)) playMusic(player, setStatus)
    }
    playMusic(player, setStatus)
    document.addEventListener('click', resumeAfterInteraction, true)
    document.addEventListener('keydown', resumeAfterInteraction, true)
    return () => {
      document.removeEventListener('click', resumeAfterInteraction, true)
      document.removeEventListener('keydown', resumeAfterInteraction, true)
    }
  }, [enabled])

  function changePreference() {
    const next = !enabled
    setStatus('')
    if (next) playMusic(audio.current, setStatus)
    else audio.current.pause()
    setEnabled(next)
    try {
      localStorage.setItem(preferenceKey, next ? 'on' : 'off')
    } catch {
      // The control still works in memory if storage is unavailable.
    }
  }

  const Icon = enabled ? Volume2 : VolumeX
  const title = enabled && status === 'waiting'
    ? 'Music starts after you interact with the page'
    : enabled ? 'Turn music off' : 'Turn music on'

  return <div className="music-control">
    <audio ref={audio} loop preload="none" onPlaying={() => setStatus('playing')} />
    <button ref={toggle} type="button" className="music-toggle" aria-label="Background music"
      aria-pressed={enabled} title={title} onClick={changePreference}>
      <Icon aria-hidden="true" size={16} strokeWidth={1.6} /><span>Music</span>
    </button>
    {enabled && status === 'unavailable' && <span className="music-message" role="status">Music couldn’t play. Try again in a moment.</span>}
  </div>
}
