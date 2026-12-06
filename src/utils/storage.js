import { tarotCards } from '../data/tarotCards.js'

const journalKey = 'inner-orbit:journal'
const preferencesKey = 'inner-orbit:preferences'
const textFields = ['expression', 'question', 'reflection', 'daily', 'intention']
const listFields = ['moods', 'prompts']

function storedEntries() {
  const raw = localStorage.getItem(journalKey)
  if (raw === null) return []
  try {
    const entries = JSON.parse(raw)
    if (Array.isArray(entries)) return entries
  } catch {
    // Leave the stored data untouched when its structure cannot be recovered.
  }
  throw new Error('Unreadable journal', { cause: 'damaged' })
}

function hasReadingIdentity(entry) {
  return entry && typeof entry.id === 'string' && entry.id.length > 0 &&
    Number.isInteger(entry.cardId) && Boolean(tarotCards[entry.cardId]) &&
    ['upright', 'reversed'].includes(entry.orientation)
}

function journalState(records) {
  const entries = []
  let issue = ''
  for (const record of records) {
    if (!hasReadingIdentity(record)) {
      issue = 'partial'
      continue
    }
    const entry = { ...record }
    if (typeof entry.date !== 'string' || !Number.isFinite(Date.parse(entry.date))) {
      if (entry.date != null) issue = 'partial'
      entry.date = ''
    }
    if (!['1', '2', '3', '4', '5'].includes(entry.intensity)) {
      if (entry.intensity != null && entry.intensity !== '') issue = 'partial'
      entry.intensity = ''
    }
    for (const key of textFields) {
      if (typeof record[key] !== 'string') {
        if (record[key] != null) issue = 'partial'
        entry[key] = ''
      }
    }
    for (const key of listFields) {
      entry[key] = Array.isArray(record[key]) ? record[key].filter(value => typeof value === 'string') : []
      if (record[key] != null && (!Array.isArray(record[key]) || entry[key].length !== record[key].length)) issue = 'partial'
    }
    entries.push(entry)
  }
  return { entries, issue }
}

export function readJournal() {
  try {
    return journalState(storedEntries())
  } catch (error) {
    return { entries: [], issue: error.cause === 'damaged' ? 'damaged' : 'unavailable' }
  }
}

export function saveEntry(entry) {
  const records = [entry, ...storedEntries().filter(item => item?.id !== entry.id)]
  localStorage.setItem(journalKey, JSON.stringify(records))
  return journalState(records)
}

export function clearJournal() {
  localStorage.removeItem(journalKey)
}

export function journalSaveMessage(error) {
  if (error.cause === 'damaged') return 'The saved journal could not be read. Your draft is still here, and the stored data was left untouched.'
  if (error.name === 'QuotaExceededError') return 'This browser has no space to save the reading. Your draft is still here.'
  return 'This browser could not save the reading. Your draft is still here.'
}

export function readPreferences() {
  try {
    const data = JSON.parse(localStorage.getItem(preferencesKey))
    return { motion: data?.motion === 'reduce' ? 'reduce' : 'system', name: typeof data?.name === 'string' ? data.name : '' }
  } catch {
    return { motion: 'system', name: '' }
  }
}

export function writePreferences(preferences) {
  localStorage.setItem(preferencesKey, JSON.stringify(preferences))
}
