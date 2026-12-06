import {
  Bell, BookOpen, CloudMoon, Compass, Droplets, Flame, Flower2, Footprints,
  Globe, HeartHandshake, Hourglass, Lamp, Leaf, Link2, Moon, Mountain,
  Orbit, Scale, Sparkle, Star, Sun, WandSparkles, Zap
} from 'lucide-react'

const illustrations = {
  Bell, BookOpen, CloudMoon, Compass, Droplets, Flame, Flower2, Footprints,
  Globe, HeartHandshake, Hourglass, Lamp, Leaf, Link2, Moon, Mountain,
  Orbit, Scale, Star, Sun, WandSparkles, Zap
}
const numerals = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI']

export function TarotArt({ card, orientation = 'upright' }) {
  const Icon = illustrations[card.illustration]
  return <span className={`tarot-art palette-${card.id % 4}`} aria-label={`${card.name}, ${orientation}`} role="img">
    <span className={`foil-frame ${orientation}`} aria-hidden="true">
      <span className="card-index">{numerals[card.id]}</span>
      <span className="illustration-ring"><Icon strokeWidth={1} /><span className="art-orbit" /></span>
      <span className="card-landscape" />
      <span className="card-caption">{card.name}</span>
    </span>
  </span>
}

export function CardBack() {
  return <span className="card-back" aria-hidden="true"><span className="foil-frame">
    <span className="card-index">✦</span>
    <span className="back-seal"><Moon strokeWidth={1.15} /><Sparkle strokeWidth={1.15} /></span>
    <span className="card-caption">✦</span>
  </span></span>
}

export function HeroArt() {
  return <div className="celestial-art" aria-hidden="true">
    <svg viewBox="0 0 490 460" fill="none" className="celestial-map">
      <defs>
        <radialGradient id="sky-glow"><stop stopColor="#FAE7D8" /><stop offset="1" stopColor="#EAD7ED" stopOpacity="0" /></radialGradient>
        <linearGradient id="moon-gold" x1="164" y1="146" x2="341" y2="302" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF5DB" /><stop offset=".7" stopColor="#E8BF9E" /><stop offset="1" stopColor="#B987AE" />
        </linearGradient>
        <linearGradient id="violet-night" x1="112" y1="86" x2="375" y2="372" gradientUnits="userSpaceOnUse">
          <stop stopColor="#BF9EC4" /><stop offset=".65" stopColor="#78628F" /><stop offset="1" stopColor="#68567D" />
        </linearGradient>
        <clipPath id="moon-window"><circle cx="245" cy="228" r="125" /></clipPath>
        <path id="sky-star" d="M0-12C1-3 3-1 12 0 3 1 1 3 0 12-1 3-3 1-12 0-3-1-1-3 0-12Z" />
      </defs>
      <circle cx="245" cy="228" r="212" fill="url(#sky-glow)" />
      <circle cx="245" cy="228" r="173" stroke="#A78BB1" strokeOpacity=".52" />
      <circle cx="245" cy="228" r="153" stroke="#A78BB1" strokeDasharray="1 6" />
      <ellipse cx="245" cy="228" rx="222" ry="71" transform="rotate(-33 245 228)" stroke="#A78BB1" />
      <ellipse cx="245" cy="228" rx="204" ry="86" transform="rotate(33 245 228)" stroke="#B69ABD" strokeOpacity=".62" />
      <circle cx="245" cy="228" r="132" stroke="#9D7EAA" />
      <circle cx="245" cy="228" r="125" fill="url(#violet-night)" />
      <g clipPath="url(#moon-window)">
        <path d="M280 128a107 107 0 1 0 66 163c-57 33-134 6-142-59-6-43 22-86 76-104Z" fill="url(#moon-gold)" />
        <path d="M188 173c-31 32-37 69-17 104m-4-68c-5 28 6 59 23 77m12 16c16 15 39 23 65 24" stroke="#fff4de" strokeOpacity=".64" />
        <path d="M111 312q63-43 132 2t133-5M104 335q72-41 146-2t125-7M106 358q76-35 136 0t136-10" stroke="#F7E5D8" strokeOpacity=".54" />
        <g fill="#FFF0D7"><use href="#sky-star" x="273" y="210" /><use href="#sky-star" x="319" y="250" transform="translate(122 96) scale(.62)" /><circle cx="303" cy="185" r="2" /><circle cx="331" cy="213" r="1.5" /><circle cx="240" cy="247" r="1.2" /></g>
      </g>
      <g fill="#745483" className="sky-sparks"><use href="#sky-star" x="104" y="104" /><use href="#sky-star" x="398" y="142" /><use href="#sky-star" x="362" y="356" /><circle cx="118" cy="343" r="3" /><circle cx="385" cy="284" r="3" /></g>
      <g fill="#A07EB1" className="sky-sparks delayed"><use href="#sky-star" x="245" y="56" /><use href="#sky-star" x="245" y="402" /><circle cx="76" cy="236" r="3" /><circle cx="413" cy="228" r="2" /></g>
    </svg>
  </div>
}
