import { intentions, moods, prompts } from '../data/options.js'
import { journeys } from '../data/journeys.js'
import { perspectives } from '../data/perspectives.js'
import { tarotCards } from '../data/tarotCards.js'
import { reflectionGuide } from './guidedReflection.js'

const keywords = {
  relationship: /\b(my relationships?|our relationship|this relationship|talk to my partner|my (?:boyfriend|girlfriend|spouse|family)|our marriage|(?:recent|our|my) breakup|my friendships?|co-parenting)\b/i,
  career: /\b(at work|work or study|work deadlines?|my workload|(?:new|my|changing|switching|leaving) jobs?|my career|my boss|my coworkers?|job interviews?|workplace conflicts?|(?:final|my|upcoming) exams?)\b/i,
  selfDiscovery: /\b(my identity|my values|my habits|my priorities|self-discovery|self-confidence|my sense of self|who i am|understand myself|disconnected from myself)\b/i
}

const topicNames = {
  relationship: 'relationships',
  career: 'work or study',
  selfDiscovery: 'self-discovery'
}

const promptTopics = {
  [prompts[3]]: 'relationship',
  [prompts[5]]: 'selfDiscovery',
  [prompts[7]]: 'selfDiscovery'
}

const sharedPacing = {
  steady: 'Make this small enough that you can stop as soon as you’ve had enough.',
  soft: 'Give yourself the option of doing this quietly or with company you feel at ease with.',
  curious: 'Let this be a short experiment. You can leave any questions unanswered.',
  open: 'Give the parts of this that feel inviting as much time as you want.'
}

function textTopics(text) {
  // Ignore a few common, explicit exclusions. This is a phrase rule, not a grammar parser.
  const segments = text.split(/[.!?;\n]+|\b(?:but|however)\b/i)
  const topics = new Set()
  for (const segment of segments) {
    const positive = segment.split(/\b(?:(?:not|isn['’]t|aren['’]t|wasn['’]t) (?:about|related to|thinking about)|unrelated to)\b/i)[0]
    const businessContext = /\b(?:business|work|project|lab) partner\b/i.test(positive)
    for (const [topic, pattern] of Object.entries(keywords)) {
      if (topic === 'relationship' && businessContext && !/\b(?:family|marriage|spouse|breakup|boyfriend|girlfriend)\b/i.test(positive)) continue
      if (pattern.test(positive)) topics.add(topic)
    }
  }
  return [...topics]
}

function choosePerspectives({ intention, journey, question = '', expression = '', prompts: selectedPrompts = [] }) {
  const contexts = new Map()
  if (intention === 'Explore a relationship.') contexts.set('relationship', { topic: 'relationship', source: 'intention' })
  for (const [source, text] of [['question', question], ['expression', expression]]) {
    for (const topic of textTopics(text)) {
      if (!contexts.has(topic)) contexts.set(topic, { topic, source })
    }
  }

  for (const prompt of selectedPrompts) {
    const topic = Object.hasOwn(promptTopics, prompt) && promptTopics[prompt]
    if (topic && !contexts.has(topic)) contexts.set(topic, { topic, source: 'prompts' })
  }
  if (contexts.size === 0 && !intention && Object.hasOwn(journeys, journey) && journeys[journey].topic) {
    const { topic } = journeys[journey]
    contexts.set(topic, { topic, source: 'startingPrompt' })
  }
  return [...contexts.values()]
}

function describeBasis({ topic, source }, { expression, question }) {
  if (source === 'startingPrompt') return 'This reflection takes its cue from the question you opened.'
  if (source === 'intention') return 'The relationship perspective follows the intention you selected.'
  if (source === 'prompts') return `The ${topicNames[topic]} perspective comes from a prompt you selected.`
  if (source === 'question' || source === 'expression') {
    const field = source === 'question' ? 'your question' : 'what you wrote'
    return `Words in ${field} suggested ${topicNames[topic]} as a possible focus. Use that focus if it fits.`
  }
  if (expression?.trim() || question?.trim()) {
    return 'The wording did not give a clear enough clue to choose a topic. This reflection stays general.'
  }
  return ''
}

function actionForCheckIn(action, selectedMoods = [], intensity) {
  if (Number(intensity) >= 4) return `If things feel intense, you can leave this for later or try only the first small part. ${action}`

  // Consider the whole check-in. Conflicting approaches call for a single flexible invitation,
  // rather than stacking a sentence for every selected feeling.
  const selected = Object.keys(moods).filter(mood => selectedMoods.includes(mood))
  const approaches = new Set(selected.map(mood => moods[mood][0]))
  if (approaches.has('mixed') || approaches.size > 1) {
    return `Give yourself room for the different feelings you selected. Try this only if it feels useful right now. ${action}`
  }
  const [first] = selected
  if (!first) return action
  const [approach, singleMoodPacing] = moods[first]
  const pacing = selected.length > 1 ? sharedPacing[approach] : singleMoodPacing
  return `${pacing} ${action}`
}

export function makeReading(draft) {
  const card = tarotCards[draft.cardId]
  const content = card[draft.orientation]
  const variants = perspectives[card.name]
  const position = draft.orientation === 'reversed' ? 1 : 0
  const [focus = { topic: 'general', source: 'card' }, ...otherContexts] = choosePerspectives(draft)
  const additionalPerspectives = otherContexts.map(context => ({
    label: topicNames[context.topic],
    text: variants[context.topic][position],
    basis: describeBasis(context, draft)
  }))
  const questionForIntention = Object.hasOwn(intentions, draft.intention) && intentions[draft.intention]
  const followUp = draft.reflectionChoice
    ? reflectionGuide(draft, focus.topic)?.options.find(option => option.id === draft.reflectionChoice)
    : undefined

  return {
    version: 3,
    meaning: content.meaning,
    symbolism: card.symbolism,
    keywords: card.keywords,
    reflection: focus.topic === 'general' ? content.reflection : variants[focus.topic][position],
    question: questionForIntention ? questionForIntention(variants.cue[position]) : content.question,
    action: actionForCheckIn(content.action, draft.moods, draft.intensity),
    focus,
    additionalPerspectives,
    basis: describeBasis(focus, draft),
    ...(followUp && { followUp: { label: followUp.label, question: followUp.question } })
  }
}

export function restoreReading(entry) {
  const saved = entry.reading
  const card = tarotCards[entry.cardId]
  const sections = ['meaning', 'reflection', 'question', 'action']
  const hasSection = section => typeof saved?.[section] === 'string' && saved[section].trim()
  if (sections.every(hasSection)) {
    const { followUp, ...snapshot } = saved
    return {
      ...snapshot,
      symbolism: hasSection('symbolism') ? saved.symbolism : card.symbolism,
      keywords: Array.isArray(saved.keywords) && saved.keywords.every(word => typeof word === 'string') ? saved.keywords : card.keywords,
      basis: typeof saved.basis === 'string' ? saved.basis : '',
      additionalPerspectives: Array.isArray(saved.additionalPerspectives)
        ? saved.additionalPerspectives.filter(item => item && ['label', 'text', 'basis'].every(key => typeof item[key] === 'string'))
        : [],
      ...(typeof followUp?.label === 'string' && typeof followUp.question === 'string' && { followUp })
    }
  }

  // Some older entries may lack part or all of the original interpretation.
  // Keep the authored sections that survived and clearly label any reconstruction.
  const reading = makeReading(entry)
  for (const section of [...sections, 'symbolism']) {
    if (hasSection(section)) reading[section] = saved[section]
  }
  reading.basis = ''
  reading.additionalPerspectives = []
  return { ...reading, reconstructed: true }
}

