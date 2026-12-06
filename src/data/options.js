export const prompts = [
  'Something has been bothering me.', 'I feel overwhelmed.', 'I’m worried about the future.',
  'I’m confused about a relationship.', 'I need to make a decision.', 'I feel disconnected from myself.',
  'I can’t quite explain it.', 'I just want to understand myself.'
]

export const moods = {
  Anxious: ['steady', 'If you’d like, take a moment to notice your surroundings first.'],
  Overwhelmed: ['steady', 'Give yourself permission to do just the smallest part of this.'],
  Sad: ['soft', 'Give yourself a little time before trying this, if you need it.'],
  Frustrated: ['steady', 'You can pause for a moment before choosing what to do.'],
  Lonely: ['soft', 'If you’d like company, you can do this alongside someone you trust.'],
  Calm: ['open', 'Take this at a pace that lets you keep any steadiness you’re feeling.'],
  Confused: ['curious', 'Try this without needing to settle on an answer.'],
  Hopeful: ['open', 'Treat this as a small way to explore what feels possible.'],
  Numb: ['soft', 'If it feels comfortable, notice one neutral detail around you before you start.'],
  'Mixed feelings': ['mixed', 'Leave room for more than one feeling while you try this.'],
  'Not sure': ['curious', 'Start wherever you are, even if you don’t have a name for how you feel.']
}

export const intentions = {
  'Understand my feelings.': cue => `What feeling comes up when you think about ${cue}?`,
  'Let go of some pressure.': cue => `What expectation could you loosen as you consider ${cue}?`,
  'Find a new perspective.': cue => `What might someone you trust notice about ${cue} that you haven’t considered?`,
  'Explore a relationship.': cue => `Where could ${cue} make a difference in this connection?`,
  'Think about my next step.': cue => `What is one small way to begin ${cue}?`,
  'Open reading.': null
}

export const dailyPrompts = [
  'What part of yourself could use a little more kindness today?',
  'What is one thing you wish someone would ask you about?',
  'Where in your day do you feel most like yourself?',
  'What would feel like enough for today?',
  'What is something small you can make room for this week?',
  'What have you been carrying that you could set down for a moment?',
  'What did you need today that you almost overlooked?'
]

export function dailyPrompt(now = new Date()) {
  const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
  return dailyPrompts[((day % dailyPrompts.length) + dailyPrompts.length) % dailyPrompts.length]
}
