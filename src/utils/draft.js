import { tarotCards } from '../data/tarotCards.js'
import { journeys, todayGuidance } from '../data/journeys.js'
import { shuffleDeck } from './drawCard.js'

const draftKey = 'inner-orbit:draft'
export const expressionPath = '/reading/expression'
export const resumablePaths = ['check-in', 'intention', 'draw', 'result', 'reflection'].map(step => '/reading/' + step)

export function newDraft(daily = '') {
  return {
    id: crypto.randomUUID(), expression: '', prompts: [], moods: [], intensity: '', intention: '', question: '',
    reflection: '', orientation: '', cardId: null, daily, deck: shuffleDeck()
  }
}

export function beginJourney(journey, now = new Date()) {
  const draft = newDraft()
  if (!Object.hasOwn(journeys, journey)) return { draft, path: expressionPath }
  if (journey === 'daily') {
    const { cardId, prompt } = todayGuidance(now)
    return { draft: { ...draft, journey, cardId, orientation: 'upright', daily: prompt }, path: '/reading/result' }
  }
  return { draft: { ...draft, journey, startingPrompt: journeys[journey].question }, path: expressionPath }
}

export function hasDraftContent(draft) {
  return Boolean(draft.expression.trim() || draft.prompts.length || draft.moods.length ||
    draft.intensity || draft.intention || draft.question.trim() || draft.reflection.trim() || draft.cardId !== null || draft.daily || draft.journey)
}

export function readDraft() {
  try {
    const stored = JSON.parse(sessionStorage.getItem(draftKey))
    const draft = stored?.draft
    if (!draft || typeof draft.id !== 'string' ||
      !['expression', 'intention', 'question', 'reflection', 'intensity', 'daily'].every(key => typeof draft[key] === 'string') ||
      !['prompts', 'moods'].every(key => Array.isArray(draft[key]) && draft[key].every(value => typeof value === 'string')) ||
      !Array.isArray(draft.deck) || draft.deck.length !== tarotCards.length ||
      new Set(draft.deck).size !== tarotCards.length || !draft.deck.every(id => Number.isInteger(id) && tarotCards[id])) return null

    const hasCard = draft.cardId === null
      ? draft.orientation === ''
      : Number.isInteger(draft.cardId) && Boolean(tarotCards[draft.cardId]) && ['upright', 'reversed'].includes(draft.orientation)

    if (!hasCard || (draft.journey != null && !Object.hasOwn(journeys, draft.journey)) ||
      (draft.startingPrompt != null && typeof draft.startingPrompt !== 'string') ||
      (draft.reflectionChoice != null && typeof draft.reflectionChoice !== 'string') ||
      (draft.journey === 'daily' && (draft.cardId === null || draft.orientation !== 'upright'))) return null
    return { draft, path: resumablePaths.includes(stored.path) ? stored.path : expressionPath }
  } catch {
    return null
  }
}

export function writeDraft(draft, path) {
  if (hasDraftContent(draft) || path !== expressionPath) {
    sessionStorage.setItem(draftKey, JSON.stringify({ draft, path }))
  } else {
    sessionStorage.removeItem(draftKey)
  }
}
