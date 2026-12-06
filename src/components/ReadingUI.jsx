import { ArrowLeft, ArrowRight, Check, CircleHelp, Cloud, CloudFog, Flame, Flower2, Orbit, Sparkle, Waves, Wind, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { moods } from '../data/options.js'

export function Choices({ options, value, onChange, label, single = false, optionLabels }) {
  return <div className="choices" role="group" aria-label={label}>
    {options.map(option => {
      const selected = single ? value === option : value.includes(option)
      return <button className="choice" type="button" aria-pressed={selected} aria-label={optionLabels?.[option]} key={option} onClick={() => {
        if (single) onChange(selected ? '' : option)
        else onChange(selected ? value.filter(item => item !== option) : [...value, option])
      }}>{option}<Check className="choice-check" size={13} aria-hidden="true" /></button>
    })}
  </div>
}

const moodSymbols = {
  Anxious: [Wind, '#e6d5ed'], Overwhelmed: [Waves, '#dcd1ed'], Sad: [Cloud, '#d5ddeb'],
  Frustrated: [Flame, '#efd2c4'], Lonely: [Orbit, '#dfd2e6'], Calm: [Flower2, '#dbe7d5'],
  Confused: [Zap, '#e9ddcc'], Hopeful: [Sparkle, '#f1e0bf'], Numb: [CloudFog, '#e0e1e9'],
  'Mixed feelings': [Orbit, '#e3d7dc'], 'Not sure': [CircleHelp, '#e7dfed']
}

export function MoodOrbs({ value, onChange }) {
  return <div className="mood-orbs" role="group" aria-label="Emotional states">
    {Object.keys(moods).map(name => {
      const [Icon, tint] = moodSymbols[name]
      const selected = value.includes(name)
      return <button type="button" key={name} className="mood-orb" aria-pressed={selected}
        onClick={() => onChange(selected ? value.filter(item => item !== name) : [...value, name])}>
        <span className="mood-sphere" style={{ '--mood-tint': tint }} aria-hidden="true">
          <Icon size={24} strokeWidth={1.4} /><span className="mood-check"><Check size={12} /></span>
        </span>
        <span>{name}</span>
      </button>
    })}
  </div>
}

export function StepHeading({ title, description, eyebrow }) {
  return <div className="step-heading">{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1 tabIndex={-1} data-page-heading>{title}</h1>{description && <p className="step-description">{description}</p>}</div>
}

export function Actions({ back, next, label = 'Continue', onNext, skip, skipLabel = 'Skip for now', disabled }) {
  return <div className="step-actions">
    {back && <Link className="text-link" to={back}><ArrowLeft size={16} /> Back</Link>}
    <div className="actions-right">
      {skip && <button className="text-link" type="button" onClick={skip}>{skipLabel}</button>}
      {next && <Link className="button primary" to={next}>{label} <ArrowRight size={17} /></Link>}
      {onNext && <button className="button primary" type="button" disabled={disabled} onClick={onNext}>{label} <ArrowRight size={17} /></button>}
    </div>
  </div>
}
