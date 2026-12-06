import { BookOpen, House, LockKeyhole, Settings2, Sparkle, WandSparkles } from 'lucide-react'
import { Link, NavLink, useMatch } from 'react-router-dom'
import MusicToggle from './MusicToggle.jsx'

export function OrbitMark({ className = '' }) {
  return <span className={'orbit-mark ' + className} aria-hidden="true"><Sparkle strokeWidth={1.3} /></span>
}

export function Header() {
  return <header className="site-header">
    <div className="shell header-inner">
      <Link className="brand" to="/"><OrbitMark /> INNER ORBIT</Link>
      <div className="header-controls">
        <MusicToggle />
        <span className="private-label" title="Private by design"><LockKeyhole size={14} aria-hidden="true" /><span>Private by design</span></span>
      </div>
    </div>
  </header>
}

const items = [
  ['Home', '/', House], ['Reading', '/reading', WandSparkles],
  ['Journal', '/journal', BookOpen], ['Settings', '/settings', Settings2]
]

export function Navigation({ readingPath }) {
  const inReading = Boolean(useMatch('/reading/*'))
  return <footer className="site-footer"><nav aria-label="Main navigation" className="bottom-nav">
    {items.map(([label, path, Icon]) => {
      const content = <><span className="nav-icon"><Icon size={19} strokeWidth={1.7} /></span><span>{label}</span></>
      return path === '/reading'
        ? <Link key={path} to={readingPath} className={inReading ? 'active' : undefined} aria-current={inReading ? 'page' : undefined}>{content}</Link>
        : <NavLink key={path} to={path} end={path === '/'}>{content}</NavLink>
    })}
  </nav></footer>
}
