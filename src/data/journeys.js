import { dailyPrompt } from './options.js'
import { tarotCards } from './tarotCards.js'

export const journeys = {
  selfDiscovery: {
    question: 'Why is this still on my mind?',
    description: 'For a feeling or a moment you keep coming back to.',
    prompt: 'Start with what happened, even if you’re still figuring out what it meant to you.',
    topic: 'selfDiscovery',
    prompts: [
      'A feeling that keeps coming back.',
      'A strength I tend to overlook.',
      'A pattern in how I relate to others.',
      'Something I’m learning about what matters to me.'
    ]
  },
  relationship: {
    question: 'What do I wish I’d said?',
    description: 'For a conversation that didn’t quite feel finished.',
    prompt: 'You can start with the moment you keep replaying or the words you held back.',
    topic: 'relationship',
    prompts: [
      'A conversation I keep replaying.',
      'Uncertainty about where I stand.',
      'Something I wish I could say.',
      'A connection that has changed.'
    ]
  },
  daily: {}
}

export function todayGuidance(now = new Date()) {
  const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
  const cardId = ((day % tarotCards.length) + tarotCards.length) % tarotCards.length
  return { cardId, prompt: dailyPrompt(now) }
}
