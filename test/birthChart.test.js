import assert from 'node:assert/strict'
import test from 'node:test'
import { birthChart, birthInstant, planetPosition, relationshipAspects } from '../src/utils/birthChart.js'
import { readBirthProfiles, removeBirthProfile, saveBirthProfile } from '../src/utils/birthProfiles.js'

const birth = { date: '2000-01-01', time: '12:00', timeZone: 'UTC', occurrence: '' }

test('birth times convert to UTC, including daylight saving gaps and repeated hours', () => {
  assert.equal(birthInstant({ ...birth, date: '2024-07-01', timeZone: 'America/New_York' }).toISOString(), '2024-07-01T16:00:00.000Z')
  assert.equal(birthInstant({ ...birth, timeZone: 'Asia/Kathmandu' }).toISOString(), '2000-01-01T06:15:00.000Z')
  assert.throws(() => birthInstant({ ...birth, date: '2024-03-10', time: '02:30', timeZone: 'America/New_York' }), /did not occur/)
  const repeated = { ...birth, date: '2024-11-03', time: '01:30', timeZone: 'America/New_York' }
  assert.throws(() => birthInstant(repeated), { cause: 'ambiguous' })
  assert.equal(birthInstant({ ...repeated, occurrence: 'earlier' }).toISOString(), '2024-11-03T05:30:00.000Z')
  assert.equal(birthInstant({ ...repeated, occurrence: 'later' }).toISOString(), '2024-11-03T06:30:00.000Z')
  assert.throws(() => birthInstant({ ...birth, date: '2000-02-30' }), /valid/)
})

test('planetary charts derive signs and omit the Moon when time is unknown', () => {
  const chart = birthChart(birth)
  assert.equal(Object.keys(chart).length, 10)
  assert.equal(chart.Sun.sign, 'Capricorn')
  assert.ok(Math.abs(chart.Sun.longitude - 280.37) < 0.05)
  assert.equal(chart.Moon.sign, 'Scorpio')
  assert.ok(Math.abs(chart.Moon.longitude - 223.32) < 0.05)
  assert.equal(birthChart({ ...birth, time: '' }).Moon, null)
  assert.equal(planetPosition(360).sign, 'Aries')
  assert.equal(planetPosition(-1).sign, 'Pisces')
})

test('relationship aspects use the shortest angle and exclude unknown placements', () => {
  const first = { Mercury: planetPosition(359), Moon: null }
  const second = { Mercury: planetPosition(1), Venus: planetPosition(119), Moon: planetPosition(179) }
  const aspects = relationshipAspects(first, second)
  assert.deepEqual(new Set(aspects.map(({ name }) => name)), new Set(['Trine', 'Opposition', 'Conjunction']))
  assert.deepEqual(aspects.map(({ deviation }) => deviation), [0, 0, 2])
  assert.equal(aspects.find(({ name }) => name === 'Conjunction').distance, 2)
  assert.ok(aspects.every(aspect => aspect.first === 'Mercury'))
  assert.deepEqual(relationshipAspects({ Sun: planetPosition(0) }, { Sun: planetPosition(30) }), [])
})

test('saved birth profiles can be added, edited, and removed independently', t => {
  const memory = new Map()
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value)
  } })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  })
  const self = { ...birth, id: 'self', kind: 'self', name: 'River' }
  const one = { ...birth, id: 'one', kind: 'friend', name: 'Sky' }
  const two = { ...birth, id: 'two', kind: 'friend', name: 'Aster' }
  assert.deepEqual(readBirthProfiles(), [])
  saveBirthProfile(self)
  saveBirthProfile(one)
  saveBirthProfile(two)
  saveBirthProfile({ ...one, name: 'New Sky' })
  assert.deepEqual(readBirthProfiles().map(person => person.name), ['River', 'Aster', 'New Sky'])
  assert.deepEqual(removeBirthProfile(two.id).map(person => person.id), ['self', 'one'])
  memory.set('inner-orbit:birth-profiles', '{bad json')
  assert.throws(() => saveBirthProfile(self))
  assert.equal(memory.get('inner-orbit:birth-profiles'), '{bad json')
})

