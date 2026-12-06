import { Body, Ecliptic, GeoVector, SunPosition } from 'astronomy-engine'

export const zodiacSigns = [
  ['Aries', '♈'], ['Taurus', '♉'], ['Gemini', '♊'], ['Cancer', '♋'], ['Leo', '♌'], ['Virgo', '♍'],
  ['Libra', '♎'], ['Scorpio', '♏'], ['Sagittarius', '♐'], ['Capricorn', '♑'], ['Aquarius', '♒'], ['Pisces', '♓']
]

export const planetNames = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']
const personalPlanets = planetNames.slice(0, 5)

export function localDateString(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function birthInstant({ date, time, timeZone, occurrence }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || (time && !/^\d{2}:\d{2}$/.test(time))) {
    throw new Error('Enter a valid birth date and time.')
  }
  const [year, month, day] = date.split('-').map(Number)
  const [hours, minutes] = (time || '12:00').split(':').map(Number)
  const wallClock = Date.UTC(year, month - 1, day, hours, minutes)
  const wallDate = new Date(wallClock)
  if (year < 1900 || date > localDateString() || wallDate.toISOString().slice(0, 10) !== date || hours > 23 || minutes > 59) {
    throw new Error('Enter a birth date from 1900 through today and a valid local time.')
  }

  let formatter
  try {
    if (!timeZone) throw new RangeError()
    formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone, calendar: 'gregory', numberingSystem: 'latn', hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit'
    })
  } catch {
    throw new Error('Choose the time zone used at the birthplace.')
  }

  function localClock(timestamp) {
    const parts = Object.fromEntries(formatter.formatToParts(timestamp).map(({ type, value }) => [type, Number(value)]))
    return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second)
  }

  // Nearby offsets include both sides of a daylight saving change.
  const offsets = new Set([-36, -12, 0, 12, 36].map(hoursAway => {
    const timestamp = wallClock + hoursAway * 3600000
    return localClock(timestamp) - timestamp
  }))
  const candidates = [...offsets].map(offset => wallClock - offset)
    .filter(timestamp => localClock(timestamp) === wallClock).sort((first, second) => first - second)

  if (!candidates.length) throw new Error('That local time did not occur in this time zone. Check the date, time and zone.')
  if (candidates.length > 1 && !['earlier', 'later'].includes(occurrence)) {
    throw new Error('That hour occurred twice. Choose the earlier or later occurrence, or leave the time blank.', { cause: 'ambiguous' })
  }
  return new Date(occurrence === 'later' ? candidates.at(-1) : candidates[0])
}

function wrap(angle) {
  return ((angle % 360) + 360) % 360
}

export function planetPosition(longitude) {
  const normalized = wrap(longitude)
  const [sign, glyph] = zodiacSigns[Math.floor(normalized / 30)]
  return { longitude: normalized, sign, glyph, degree: Math.floor((normalized % 30) * 10) / 10 }
}

export function birthChart(profile) {
  const instant = birthInstant(profile)
  return Object.fromEntries(planetNames.map(planet => {
    if (planet === 'Moon' && !profile.time) return [planet, null]
    const longitude = planet === 'Sun'
      ? SunPosition(instant).elon
      : Ecliptic(GeoVector(Body[planet], instant, true)).elon
    return [planet, planetPosition(longitude)]
  }))
}

const aspectRules = [
  { name: 'Conjunction', angle: 0, orb: 6, theme: 'Emphasis', reading: 'These two themes may come into focus together. Notice when that feels familiar and when it makes the exchange feel more intense.' },
  { name: 'Sextile', angle: 60, orb: 4, theme: 'Opportunity', reading: 'There may be an opening to support each other here. Look for one small gesture that would make the connection easier.' },
  { name: 'Square', angle: 90, orb: 6, theme: 'Different rhythms', reading: 'These themes may ask for different things at the same moment. Try naming both needs before looking for a compromise.' },
  { name: 'Trine', angle: 120, orb: 6, theme: 'Ease', reading: 'These themes may have room to work together. Notice a moment when this part of the connection feels easy and what helps it happen.' },
  { name: 'Opposition', angle: 180, orb: 6, theme: 'Balance', reading: 'These themes may pull toward opposite ends of a shared question. Give each point of view a turn before choosing how to respond.' }
]

const planetThemes = {
  Sun: 'what helps you feel like yourself',
  Moon: 'what feels emotionally reassuring',
  Mercury: 'how you talk and listen',
  Venus: 'how you show and receive care',
  Mars: 'how you take initiative and express frustration'
}

export function relationshipAspects(firstChart, secondChart) {
  const results = []
  for (const first of personalPlanets) {
    for (const second of personalPlanets) {
      const a = firstChart[first]
      const b = secondChart[second]
      if (!a || !b) continue
      const distance = Math.abs(wrap(a.longitude - b.longitude + 180) - 180)
      const rule = aspectRules.find(aspect => Math.abs(distance - aspect.angle) <= aspect.orb)
      if (!rule) continue
      results.push({
        ...rule, first, second, distance, deviation: Math.abs(distance - rule.angle),
        lens: first === second ? planetThemes[first] : `${planetThemes[first]} alongside ${planetThemes[second]}`
      })
    }
  }
  return results.sort((first, second) => first.deviation - second.deviation)
}
