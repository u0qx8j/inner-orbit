import assert from 'node:assert/strict'
import test from 'node:test'
import { tarotCards } from '../src/data/tarotCards.js'
import { moods, intentions, dailyPrompt } from '../src/data/options.js'
import { revealCard, shuffleDeck } from '../src/utils/drawCard.js'
import { beginJourney, hasDraftContent, newDraft, readDraft, writeDraft } from '../src/utils/draft.js'
import { todayGuidance } from '../src/data/journeys.js'
import { makeReading, restoreReading } from '../src/utils/reading.js'
import { reflectionGuide } from '../src/utils/guidedReflection.js'
import { clearJournal, journalSaveMessage, readJournal, readPreferences, saveEntry } from '../src/utils/storage.js'

const draft = { cardId: 17, orientation: 'upright', expression: '', question: '', moods: [], prompts: [], intention: '' }

test('every Major Arcana card has distinct upright and reversed content', () => {
  assert.equal(tarotCards.length, 22)
  assert.equal(new Set(tarotCards.map(card => card.name)).size, 22)
  assert.equal(new Set(tarotCards.map(card => card.illustration)).size, 22)
  for (const card of tarotCards) {
    assert.ok(card.symbolism)
    assert.equal(card.keywords.length, 3)
    for (const key of ['meaning', 'reflection', 'question', 'action']) {
      assert.ok(card.upright[key])
      assert.ok(card.reversed[key])
      assert.notEqual(card.upright[key], card.reversed[key])
    }
  }
})

test('shuffling retains each card exactly once and supports both orientations', () => {
  const first = shuffleDeck(() => 0)
  const second = shuffleDeck(() => 0.99)
  assert.equal(new Set(first).size, 22)
  assert.equal(new Set(second).size, 22)
  assert.notDeepEqual(first, second)
  assert.deepEqual(revealCard(0, () => 0.49), { cardId: 0, orientation: 'upright' })
  assert.deepEqual(revealCard(0, () => 0.5), { cardId: 0, orientation: 'reversed' })
})

test('repeated shuffles let every card reach the first position and reveal both orientations', () => {
  let state = 42
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 2 ** 32
  }
  const firstCards = new Set()
  const orientations = new Set()
  for (let index = 0; index < 400; index++) {
    const deck = shuffleDeck(random)
    assert.equal(new Set(deck.slice(0, 3)).size, 3)
    firstCards.add(deck[0])
    orientations.add(revealCard(deck[0], random).orientation)
  }
  assert.equal(firstCards.size, 22)
  assert.deepEqual(orientations, new Set(['upright', 'reversed']))
})

test('written context, moods, intention, card, and orientation inform the reflection', () => {
  const base = makeReading(draft)
  const full = makeReading({
    ...draft, expression: 'I have work deadlines.', moods: ['Overwhelmed', 'Sad'], intention: 'Find a new perspective.'
  })
  assert.match(full.basis, /work or study/)
  assert.notEqual(full.reflection, base.reflection)
  assert.match(full.action, /different feelings you selected/)
  assert.match(full.question, /someone you trust/)
  assert.match(makeReading({ ...draft, question: 'How can I talk to my partner?' }).reflection, /connection/)
  assert.equal(makeReading({ ...draft, prompts: ['I just want to understand myself.'] }).focus.source, 'prompts')
  assert.notEqual(base.meaning, makeReading({ ...draft, cardId: 0 }).meaning)
  assert.notEqual(base.question, makeReading({ ...draft, orientation: 'reversed' }).question)
  for (const mood of Object.keys(moods)) {
    assert.notEqual(makeReading({ ...draft, moods: [mood] }).action, base.action)
  }
})

test('all 22 cards have distinct readings in both orientations for every perspective', () => {
  const written = ['', 'I have work deadlines.', 'My family is on my mind.', 'I’m writing about my values.']
  const reflections = new Set()
  for (const { id } of tarotCards) {
    for (const orientation of ['upright', 'reversed']) {
      for (const [index, expression] of written.entries()) {
        const reading = makeReading({ ...draft, cardId: id, orientation, expression })
        assert.equal(reading.focus.topic, ['general', 'career', 'relationship', 'selfDiscovery'][index])
        for (const key of ['meaning', 'symbolism', 'reflection', 'question', 'action']) assert.ok(reading[key])
        assert.ok(!reflections.has(reading.reflection), `Repeated reflection for card ${id}, ${orientation}, ${reading.focus.topic}`)
        reflections.add(reading.reflection)
      }
    }
  }
  assert.equal(reflections.size, 176)
})

test('every intention has an orientation-specific question, with an open reading as the default', () => {
  for (const { id } of tarotCards) {
    for (const orientation of ['upright', 'reversed']) {
      const questions = Object.keys(intentions).map(intention =>
        makeReading({ ...draft, cardId: id, orientation, intention }).question)
      assert.equal(new Set(questions).size, 6)
      assert.equal(questions.at(-1), makeReading({ ...draft, cardId: id, orientation }).question)
    }
  }
  const base = { ...draft, intention: 'Think about my next step.' }
  assert.notEqual(makeReading(base).question, makeReading({ ...base, orientation: 'reversed' }).question)
})

test('The Lovers relationship follow-ups respond to the chosen direction and preserve the original meaning', () => {
  const lovers = { ...draft, cardId: 6, intention: 'Explore a relationship.' }
  const base = makeReading(lovers)
  const guide = reflectionGuide(lovers, base.focus.topic)
  assert.match(guide.prompt, /certainty in this connection/)
  assert.equal(base.followUp, undefined)
  const [reassurance, values, uncertain] = guide.options
  const chosen = makeReading({ ...lovers, reflectionChoice: values.id })
  assert.equal(chosen.meaning, base.meaning)
  assert.deepEqual(chosen.followUp, { label: values.label, question: values.question })
  assert.notEqual(reassurance.question, values.question)
  assert.match(uncertain.label, /not sure/)
  assert.deepEqual(restoreReading({ ...lovers, reading: chosen }).followUp, chosen.followUp)
  assert.equal(makeReading({ ...lovers, orientation: 'reversed', reflectionChoice: values.id }).followUp, undefined)
  assert.equal(makeReading({ ...lovers, intention: '', reflectionChoice: values.id }).followUp, undefined)
  assert.equal(reflectionGuide({ ...lovers, journey: 'daily' }, 'relationship'), null)
})

test('all cards have optional follow-up questions tied to their orientation', () => {
  const tailored = new Set()
  for (const { id } of tarotCards) {
    for (const orientation of ['upright', 'reversed']) {
      const guide = reflectionGuide({ ...draft, cardId: id, orientation }, 'selfDiscovery')
      assert.equal(guide.options.length, 3)
      assert.equal(new Set(guide.options.map(option => option.question)).size, 3)
      tailored.add(guide.options[0].question)
    }
  }
  assert.equal(tailored.size, 44)
})

test('topic precedence favors a selected relationship lens, then a clear question over longer text', () => {
  const input = { ...draft, expression: 'I’m changing jobs.', question: 'What matters to me in this relationship?' }
  assert.deepEqual(makeReading(input).focus, { topic: 'relationship', source: 'question' })
  assert.deepEqual(makeReading({ ...input, question: '' }).focus, { topic: 'career', source: 'expression' })
  assert.deepEqual(makeReading({ ...input, intention: 'Explore a relationship.' }).focus, { topic: 'relationship', source: 'intention' })
  assert.equal(makeReading({ ...draft, expression: 'Jobs and relationships.' }).focus.topic, 'general')
})

test('specific mixed topics get separate perspectives while exclusions and ambiguous words stay general', () => {
  const reading = makeReading({ ...draft, expression: 'My family has been on my mind. At work, I have new responsibilities.' })
  assert.equal(reading.focus.topic, 'relationship')
  assert.equal(reading.additionalPerspectives.length, 1)
  assert.equal(reading.additionalPerspectives[0].label, 'work or study')
  assert.notEqual(reading.additionalPerspectives[0].text, reading.reflection)
  for (const expression of ['I passed a school on my walk.', 'I met my business partner.', 'It is not about my job.', 'A job well done.']) {
    assert.equal(makeReading({ ...draft, expression }).focus.topic, 'general', expression)
  }
  assert.equal(makeReading({ ...draft, expression: 'It isn’t about my job, but my family is on my mind.' }).focus.topic, 'relationship')
})

test('empty and unrecognized writing stay general, while long text can supply a possible topic', () => {
  const base = makeReading(draft)
  const unrecognized = makeReading({ ...draft, expression: 'The window was open when I got home.' })
  assert.equal(unrecognized.reflection, base.reflection)
  assert.equal(unrecognized.question, base.question)
  assert.match(unrecognized.basis, /stays general/)
  assert.equal(base.basis, '')
  const expression = 'Today is a day.\n'.repeat(10_000) + 'I have an interview for a new job.'
  const longDraft = { ...draft, expression }
  const matched = makeReading(longDraft)
  assert.equal(matched.focus.topic, 'career')
  assert.equal(longDraft.expression, expression)
  assert.doesNotMatch(matched.reflection, /Today is a day/)
})

test('mood pacing considers selections after the second and honors high intensity', () => {
  const steady = ['Anxious', 'Overwhelmed']
  const group = makeReading({ ...draft, moods: steady })
  const mixed = makeReading({ ...draft, moods: [...steady, 'Hopeful'] })
  assert.notEqual(group.action, makeReading({ ...draft, moods: ['Anxious'] }).action)
  assert.notEqual(group.action, mixed.action)
  assert.equal(mixed.action, makeReading({ ...draft, moods: ['Hopeful', ...steady] }).action)
  assert.match(makeReading({ ...draft, moods: steady, intensity: '5' }).action, /leave this for later/)
  assert.equal(mixed.reflection, group.reflection)
})

test('daily prompts are consistent within a local calendar day', () => {
  assert.equal(dailyPrompt(new Date(2026, 11, 6, 0, 5)), dailyPrompt(new Date(2026, 11, 6, 23, 55)))
  assert.notEqual(dailyPrompt(new Date(2026, 11, 6)), dailyPrompt(new Date(2026, 11, 7)))
})

test('starter questions guide an empty reading while leaving the user’s focus open', () => {
  const self = beginJourney('selfDiscovery')
  const relationship = beginJourney('relationship')
  assert.equal(self.path, '/reading/expression')
  assert.equal(relationship.path, self.path)
  assert.equal(self.draft.intention, '')
  assert.equal(relationship.draft.intention, '')
  assert.equal(self.draft.question, '')
  assert.equal(relationship.draft.question, '')
  assert.ok(self.draft.startingPrompt)
  assert.notEqual(relationship.draft.startingPrompt, self.draft.startingPrompt)
  const draw = { cardId: 0, orientation: 'upright' }
  assert.equal(makeReading({ ...self.draft, ...draw }).focus.topic, 'selfDiscovery')
  assert.equal(makeReading({ ...relationship.draft, ...draw }).focus.topic, 'relationship')
  assert.equal(makeReading({ ...self.draft, ...draw }).focus.source, 'startingPrompt')
  assert.equal(makeReading({ ...relationship.draft, ...draw, intention: 'Open reading.' }).focus.topic, 'general')
  assert.equal(makeReading({ ...relationship.draft, ...draw, expression: 'I am leaving my job.' }).focus.topic, 'career')
  assert.equal(makeReading({ ...self.draft, ...draw, intention: 'Explore a relationship.' }).focus.source, 'intention')
  assert.equal(beginJourney('unknown').draft.cardId, null)
})

test('daily guidance uses the featured card and prompt and survives a refresh after midnight', t => {
  mockStorage(t, 'sessionStorage')
  const date = new Date(2026, 11, 6, 12)
  const featured = todayGuidance(date)
  const { draft, path } = beginJourney('daily', date)
  assert.deepEqual(todayGuidance(new Date(2026, 11, 6, 23, 59)), featured)
  assert.notEqual(todayGuidance(new Date(2026, 11, 7)).cardId, featured.cardId)
  assert.equal(draft.cardId, featured.cardId)
  assert.equal(draft.daily, featured.prompt)
  assert.equal(draft.orientation, 'upright')
  assert.equal(path, '/reading/result')
  writeDraft(draft, path)
  assert.deepEqual(readDraft(), { draft, path })
})

function mockStorage(t, name) {
  const storage = new Map()
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, name)
  Object.defineProperty(globalThis, name, {
    configurable: true, value: {
      getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key)
    }
  })
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor)
    else delete globalThis[name]
  })
  return storage
}

test('journal round-trips, saves newest first, updates by ID, and clears', t => {
  const storage = mockStorage(t, 'localStorage')
  const date = '2026-12-06T11:35:00.000Z'
  const minimal = { cardId: 17, orientation: 'upright', date }
  assert.deepEqual(readJournal(), { entries: [], issue: '' })
  saveEntry({ ...minimal, id: 'one', reflection: 'A quiet moment.' })
  saveEntry({ ...minimal, id: 'two' })
  assert.deepEqual(readJournal().entries.map(entry => entry.id), ['two', 'one'])
  saveEntry({ ...minimal, id: 'one', reflection: 'I returned to it.' })
  assert.equal(readJournal().entries.length, 2)
  assert.equal(readJournal().entries[0].reflection, 'I returned to it.')
  const original = {
    ...draft, id: 'new', date, expression: '  Work deadlines.\nMy own words.  ',
    question: 'Could I ask for more time?', prompts: ['Something has been bothering me.'], moods: ['Mixed feelings', 'Hopeful'],
    intensity: '4', intention: 'Think about my next step.', reflection: '  I can ask.\n', daily: 'What feels manageable?'
  }
  const snapshot = makeReading(original)
  const legacy = {
    id: 'legacy', cardId: 17, orientation: 'reversed', date, reflection: 'Earlier notes',
    reading: { meaning: 'Older meaning', reflection: 'Older reflection', question: 'Older question?', action: 'Older action.' }
  }
  const partial = { id: 'partial', cardId: 8, orientation: 'upright', date, reading: { question: 'Keep this original question?' } }
  saveEntry(legacy)
  saveEntry(partial)
  saveEntry({ ...original, reading: snapshot })
  const [saved, savedPartial, savedLegacy] = readJournal().entries
  assert.deepEqual(saved, { ...original, reading: snapshot })
  assert.deepEqual(restoreReading(saved), snapshot)
  assert.deepEqual(savedLegacy.moods, [])
  assert.equal(savedLegacy.expression, '')
  assert.deepEqual(restoreReading(savedLegacy), {
    ...legacy.reading, symbolism: tarotCards[17].symbolism, keywords: tarotCards[17].keywords, basis: '', additionalPerspectives: []
  })
  assert.equal(restoreReading(savedPartial).question, partial.reading.question)
  assert.equal(restoreReading(savedPartial).reconstructed, true)
  assert.equal(restoreReading({ ...savedLegacy, reading: undefined }).reconstructed, true)
  assert.equal(JSON.parse(storage.get('inner-orbit:journal'))[2].expression, undefined)
  clearJournal()
  assert.deepEqual(readJournal(), { entries: [], issue: '' })
})

test('damaged journals are not overwritten, usable entries still open, and quota failures preserve bytes', t => {
  const storage = mockStorage(t, 'localStorage')
  const key = 'inner-orbit:journal'
  const valid = { id: 'valid', cardId: 17, orientation: 'upright', expression: 'Kept exactly.\n' }
  storage.set(key, '[{broken syntax')
  assert.equal(readJournal().issue, 'damaged')
  assert.throws(() => saveEntry(valid), error => error.cause === 'damaged')
  assert.equal(storage.get(key), '[{broken syntax')

  const broken = { id: 'broken', cardId: 90, orientation: 'reversed', reflection: 'Still in storage' }
  storage.set(key, JSON.stringify([broken, { ...valid, moods: 12, question: false }]))
  assert.equal(readJournal().issue, 'partial')
  assert.equal(readJournal().entries[0].expression, valid.expression)
  assert.deepEqual(readJournal().entries[0].moods, [])
  saveEntry({ ...valid, id: 'new' })
  assert.deepEqual(JSON.parse(storage.get(key))[1], broken)

  const before = storage.get(key)
  localStorage.setItem = () => { throw new DOMException('', 'QuotaExceededError') }
  assert.throws(() => saveEntry({ ...valid, id: 'quota' }), error => /no space/.test(journalSaveMessage(error)))
  assert.equal(storage.get(key), before)
  localStorage.getItem = () => { throw new DOMException('', 'SecurityError') }
  assert.equal(readJournal().issue, 'unavailable')
  assert.deepEqual(readPreferences(), { motion: 'system', name: '' })
})

test('session draft round-trips all fields, current step, deck and selection, and clears on reset', t => {
  const storage = mockStorage(t, 'sessionStorage')
  const current = {
    ...newDraft('Daily prompt'), expression: 'My notes.\n', question: 'What now?', prompts: ['One', 'Two'], moods: ['Calm', 'Sad'],
    cardId: 17, orientation: 'reversed', reflection: 'One thing at a time.', intensity: '4'
  }
  assert.equal(hasDraftContent(current), true)
  writeDraft(current, '/reading/reflection')
  assert.deepEqual(readDraft(), { draft: current, path: '/reading/reflection' })
  writeDraft(newDraft(), '/reading/expression')
  assert.equal(readDraft(), null)
  storage.set('inner-orbit:draft', JSON.stringify({ draft: { ...current, deck: Array(22).fill(17) } }))
  assert.equal(readDraft(), null)
})
