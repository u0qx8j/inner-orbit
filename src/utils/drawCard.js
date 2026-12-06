import { tarotCards } from '../data/tarotCards.js'

export function shuffleDeck(random = Math.random) {
  const ids = tarotCards.map(card => card.id)
  for (let index = ids.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1))
    ;[ids[index], ids[swap]] = [ids[swap], ids[index]]
  }
  return ids
}

export function revealCard(id, random = Math.random) {
  return { cardId: id, orientation: random() < 0.5 ? 'upright' : 'reversed' }
}
