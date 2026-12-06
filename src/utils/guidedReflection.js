import { perspectives } from '../data/perspectives.js'
import { tarotCards } from '../data/tarotCards.js'

const loversRelationship = {
  upright: {
    prompt: 'If you’re looking for more certainty in this connection, what feels most important to understand right now?',
    options: [
      ['reassurance', 'Wanting reassurance', 'What would you hope to hear from them? What would that help you feel or understand?'],
      ['values', 'Knowing what fits my values', 'Which of your values would you most like to see reflected in how you treat each other? What would that look like on an ordinary day?'],
      ['uncertain', 'A bit of both, or I’m not sure', 'Think of a recent moment you felt comfortable being yourself with them. What was happening, and what would you like more of?']
    ]
  },
  reversed: {
    prompt: 'If keeping the peace has left something unsaid, where would you like to begin?',
    options: [
      ['reassurance', 'Wanting to feel heard', 'What would feeling heard look like in this conversation, even if you ended up seeing things differently?'],
      ['values', 'Being honest about what matters to me', 'If you had a moment to speak without trying to smooth things over, what would you want to say about what matters to you?'],
      ['uncertain', 'A bit of both, or I’m not sure', 'What’s one small part of this conversation you could revisit when you feel ready?']
    ]
  }
}

const contextPrompts = {
  relationship: 'Where would you like to pause and look more closely at this connection?',
  career: 'Thinking about work or study, what would you like to explore a little further?',
  selfDiscovery: 'When you think about your own reaction, what are you curious about?',
  general: 'What part of this would you like to sit with a little longer?'
}

export function reflectionGuide(draft, topic) {
  if (draft.journey === 'daily') return null
  const card = tarotCards[draft.cardId]
  const cue = perspectives[card.name].cue[draft.orientation === 'reversed' ? 1 : 0]
  const guide = card.name === 'The Lovers' && topic === 'relationship'
    ? loversRelationship[draft.orientation]
    : {
      prompt: contextPrompts[topic] ?? contextPrompts.general,
      options: [
        ['notice', 'What this brings up for me', `As you think about ${cue}, what would you like to understand about your reaction?`],
        ['try', 'Something small I could try', `What’s one small way to make space for ${cue} this week?`],
        ['pause', 'I’m not sure yet', 'What’s one detail you could notice before trying to make sense of the whole situation?']
      ]
    }
  const options = guide.options.map(([id, label, question]) => ({
    id: `${card.id}:${draft.orientation}:${topic}:${id}`, label, question
  }))
  return { prompt: guide.prompt, options }
}

