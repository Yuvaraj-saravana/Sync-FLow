/**
 * SYNC FLOW – Central AI Orchestrator (Step 8)
 *
 * Deterministic, modular, rule-based multi-agent orchestration engine.
 * Designed so genuine backend LLM / external agent execution can be plugged in later
 * without changing UI or domain boundary contracts.
 *
 * Responsibilities:
 * 1. Normalize & classify incoming employee queries.
 * 2. Select only relevant specialized agent(s) from the registry.
 * 3. Enforce strict domain-level context slicing (never expose Cycle data to Workplace/Fitness,
 *    and never pass full personal profiles when minimal slices suffice).
 * 4. Execute routed agent(s) inside fault-tolerant boundaries (partial multi-agent support).
 * 5. Normalize and combine structured agent outputs while preserving provenance.
 */

import { AGENT_REGISTRY } from '../agents/agentRegistry.js'
import { getAIProviderStatus } from './aiFoodAnalysisService.js'
import { getTodayDateString } from '../utils/dateUtils.js'

export const ROUTING_OUTCOMES = {
  CYCLE_ONLY: 'cycle_only',
  NUTRITION_ONLY: 'nutrition_only',
  FITNESS_ONLY: 'fitness_only',
  WORKPLACE_ONLY: 'workplace_only',
  MULTI_AGENT: 'multi_agent',
  GENERAL_ASSISTANCE: 'general_assistance',
  AMBIGUOUS: 'ambiguous',
  UNSUPPORTED: 'unsupported',
}

const CYCLE_KEYWORDS = [
  'cycle', 'period', 'menstrual', 'follicular', 'ovulat', 'luteal',
  'bio-rhythm', 'biorhythm', 'check-in', 'checkin', 'check in',
  'cramp', 'bleeding', 'pcos', 'endometriosis', 'pregnan',
  'sleep pattern', 'energy changed', 'energy trend',
]

const NUTRITION_KEYWORDS = [
  'nutrition', 'calorie', 'calories', 'kcal', 'protein', 'carb', 'carbs',
  'carbohydrates', 'fat', 'macro', 'macros', 'meal', 'meals', 'meal-plan',
  'meal plan', 'breakfast', 'lunch', 'dinner', 'snack', 'snacks', 'food',
  'foods', 'diet', 'eat', 'ate', 'water', 'hydrat', 'drink', 'fluid',
  'catalogue', 'idli', 'dosa', 'sambar', 'pongal', 'upma', 'rice', 'chapati',
  'roti', 'dal', 'egg', 'eggs', 'milk', 'curd', 'paneer', 'chicken', 'fish',
  'apple', 'banana', 'oats', 'food scanner', 'scan meal', 'scan food',
]

const FITNESS_KEYWORDS = [
  'fitness', 'workout', 'workouts', 'exercise', 'exercises', 'stretch',
  'stretching', 'yoga', 'cardio', 'strength', 'flexibility', 'relaxation',
  'routine', 'routines', 'sets', 'reps', 'repetition', 'repetitions',
  'desk-friendly', 'desk friendly', 'desk break', 'desk reset',
  'chair squat', 'neck roll', 'pushup', 'push-up', 'bridge', 'cat cow',
  'box breathing', 'movement', 'knee hurt', 'knee pain', 'shoulder injury',
  'back pain', 'dizzy', 'dizziness', 'guided routine',
]

const WORKPLACE_KEYWORDS = [
  'workplace', 'task', 'tasks', 'deadline', 'deadlines', 'workload',
  'sprint', 'sprints', 'deliverable', 'deliverables', 'manager', 'team lead',
  'availability', 'focus hour', 'focus hours', 'focus period', 'focus on next',
  'focus next', 'work calendar', 'meeting', 'meetings', 'overdue', 'pending',
  'due this week', 'draft a message', 'send a message', 'send message',
  'slack', 'email', 'to-do', 'todo', 'working hours',
]

const HOLISTIC_WELLNESS_PHRASES = [
  'overview of my wellness',
  'wellness overview',
  'wellness summary',
  'overall wellness',
  'summarize my wellness activity',
  'daily wellness summary',
  'overview of my health',
]

const AMBIGUOUS_SINGLE_PHRASES = new Set([
  'help', 'summary', 'status', 'info', 'my info', 'show me', 'overview',
  'update', 'suggest something', 'what should i do', 'recommendations',
  'check my status', 'tell me more', 'dashboard',
])

/**
 * Checks whether any keyword matches cleanly in lowercased text.
 */
function matchesAny(text, keywords) {
  return keywords.some((kw) => {
    if (kw.length <= 3) {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      return new RegExp(`\\b${escaped}\\b`, 'i').test(text)
    }
    return text.includes(kw)
  })
}

/**
 * Classifies a user query deterministically into target domain agents and routing outcome.
 *
 * @param {string} rawQuery
 * @returns {object} Classification descriptor
 */
export function classifyQuery(rawQuery) {
  const query = String(rawQuery || '').trim()
  const q = query.toLowerCase()

  if (!q) {
    return {
      domains: ['general'],
      routingOutcome: ROUTING_OUTCOMES.AMBIGUOUS,
      generalMode: 'ambiguous',
      reason: 'Empty query requires clarification.',
    }
  }

  // 1. Explicit command-style mutation attempt detection (Part 9 safety rule)
  const isQuestion = q.startsWith('what') || q.startsWith('where') || q.startsWith('when') || q.startsWith('how') || q.startsWith('show') || q.startsWith('summarize') || q.startsWith('explain')
  const isMutationCommand =
    !isQuestion && (
      /\b(delete|remove|erase|clear)\s+(my|the|a|all)\b/i.test(q) ||
      /\b(log|add|record|save|update|change|mark)\b.*\b(for me|automatically|now)\b/i.test(q) ||
      /\bautomatically\s+(log|add|record|save|update|delete|send)\b/i.test(q)
    )

  if (isMutationCommand) {
    // If explicitly asking to send/message manager/team lead, let Workplace agent also speak if relevant
    const wantsMessage = q.includes('message') || q.includes('email') || q.includes('manager') || q.includes('team lead') || q.includes('task')
    if (wantsMessage) {
      return {
        domains: ['workplace'],
        routingOutcome: ROUTING_OUTCOMES.WORKPLACE_ONLY,
        isMutationRequest: true,
        reason: 'Workplace mutation/messaging requires unavailable module & confirmation.',
      }
    }

    const routes = []
    if (matchesAny(q, CYCLE_KEYWORDS)) routes.push({ type: 'navigate', label: 'Open Cycle Dashboard', path: '/employee/cycle' })
    if (matchesAny(q, NUTRITION_KEYWORDS)) routes.push({ type: 'navigate', label: 'Open Nutrition Meal Planner', path: '/employee/nutrition/meal-planner' })
    if (matchesAny(q, FITNESS_KEYWORDS)) routes.push({ type: 'navigate', label: 'Open Fitness Workout Library', path: '/employee/fitness/workouts' })

    return {
      domains: ['general'],
      routingOutcome: ROUTING_OUTCOMES.GENERAL_ASSISTANCE,
      generalMode: 'mutation_guardrail',
      mutationDescription: query,
      targetRoutes: routes,
      isMutationRequest: true,
      reason: 'Direct state mutations require explicit confirmation on module screens.',
    }
  }

  // 2. Holistic Wellness Overview (e.g. "Give me an overview of my wellness activity")
  if (HOLISTIC_WELLNESS_PHRASES.some((phrase) => q.includes(phrase))) {
    return {
      domains: ['cycle', 'nutrition', 'fitness'],
      routingOutcome: ROUTING_OUTCOMES.MULTI_AGENT,
      reason: 'Holistic wellness overview requested across available personal wellness domains.',
    }
  }

  // 3. Domain Signal Detection
  const matchedDomains = []
  if (matchesAny(q, CYCLE_KEYWORDS)) matchedDomains.push('cycle')
  if (matchesAny(q, NUTRITION_KEYWORDS)) matchedDomains.push('nutrition')
  if (matchesAny(q, FITNESS_KEYWORDS)) matchedDomains.push('fitness')
  if (matchesAny(q, WORKPLACE_KEYWORDS)) matchedDomains.push('workplace')

  // Edge nuance: "wellness" paired with "energy" or "symptom" without nutrition/fitness -> cycle
  if (matchedDomains.length === 0 && (q.includes('wellness') && (q.includes('energy') || q.includes('symptom') || q.includes('mood')))) {
    matchedDomains.push('cycle')
  }

  if (matchedDomains.length > 1) {
    return {
      domains: matchedDomains,
      routingOutcome: ROUTING_OUTCOMES.MULTI_AGENT,
      reason: `Multi-domain query matched: ${matchedDomains.join(', ')}.`,
    }
  }

  if (matchedDomains.length === 1) {
    const single = matchedDomains[0]
    const outcomeMap = {
      cycle: ROUTING_OUTCOMES.CYCLE_ONLY,
      nutrition: ROUTING_OUTCOMES.NUTRITION_ONLY,
      fitness: ROUTING_OUTCOMES.FITNESS_ONLY,
      workplace: ROUTING_OUTCOMES.WORKPLACE_ONLY,
    }
    return {
      domains: [single],
      routingOutcome: outcomeMap[single],
      reason: `Single-domain query matched: ${single}.`,
    }
  }

  // 4. Greeting Detection
  if (/^(hi|hello|hey|good morning|good afternoon|good evening|greetings)[!.,\s]*$/i.test(q)) {
    return {
      domains: ['general'],
      routingOutcome: ROUTING_OUTCOMES.GENERAL_ASSISTANCE,
      generalMode: 'greeting',
      reason: 'Conversational greeting.',
    }
  }

  // 5. General Assistance / Capabilities Help
  if (
    q.includes('what can you do') ||
    q.includes('what can you help') ||
    q.includes('capabilities') ||
    q.includes('who are you') ||
    q.includes('mobility ai') ||
    q.includes('how do i use') ||
    q.includes('help me get started')
  ) {
    return {
      domains: ['general'],
      routingOutcome: ROUTING_OUTCOMES.GENERAL_ASSISTANCE,
      generalMode: 'help',
      reason: 'General Mobility AI capabilities inquiry.',
    }
  }

  // 6. Ambiguous Request Detection
  if (AMBIGUOUS_SINGLE_PHRASES.has(q) || q.split(/\s+/).length <= 2) {
    const looksGeneric =
      AMBIGUOUS_SINGLE_PHRASES.has(q) ||
      ['more', 'details', 'check', 'stats', 'report', 'suggest', 'plan', 'activity', 'wellness'].some((w) => q.includes(w))
    if (looksGeneric) {
      return {
        domains: ['general'],
        routingOutcome: ROUTING_OUTCOMES.AMBIGUOUS,
        generalMode: 'ambiguous',
        reason: 'Generic or underspecified prompt.',
      }
    }
  }

  // 7. Unsupported Query Fallback
  return {
    domains: ['general'],
    routingOutcome: ROUTING_OUTCOMES.UNSUPPORTED,
    generalMode: 'unsupported',
    reason: 'Query falls outside supported SYNC FLOW modules.',
  }
}

/**
 * Enforces strict domain-level context boundaries (Part 8).
 * Prevents cross-domain leakage (e.g. Cycle data is NEVER passed to Workplace or Fitness)
 * and trims unnecessary personal fields when a minimal subset suffices.
 */
export function buildScopedAgentContext(agentId, rawContexts = {}, options = {}) {
  const { classification = {}, asOfDate = new Date() } = options

  switch (agentId) {
    case 'cycle': {
      const c = rawContexts?.cycle || {}
      return {
        profile: {
          isConfigured: Boolean(c.profile?.isConfigured),
          lastPeriodStart: c.profile?.lastPeriodStart || null,
          cycleLengthDays: c.profile?.cycleLengthDays ?? null,
          periodLengthDays: c.profile?.periodLengthDays ?? null,
          regularity: c.profile?.regularity || 'regular',
        },
        periods: Array.isArray(c.periods) ? c.periods : [],
        checkIns: Array.isArray(c.checkIns) ? c.checkIns : [],
        asOfDate,
      }
    }

    case 'nutrition': {
      const n = rawContexts?.nutrition || {}
      // Exclude age/height/weight measurements; only preference & log slices needed
      return {
        profile: {
          isConfigured: Boolean(n.profile?.isConfigured),
          dietaryPreference: n.profile?.dietaryPreference || '',
          activityLevel: n.profile?.activityLevel || '',
          nutritionGoal: n.profile?.nutritionGoal || '',
          allergies: Array.isArray(n.profile?.allergies) ? n.profile.allergies : [],
          preferredCuisines: Array.isArray(n.profile?.preferredCuisines) ? n.profile.preferredCuisines : [],
        },
        mealRecords: n.mealRecords && typeof n.mealRecords === 'object' ? n.mealRecords : {},
        customFoods: Array.isArray(n.customFoods) ? n.customFoods : [],
        hydrationByDate: n.hydrationByDate && typeof n.hydrationByDate === 'object' ? n.hydrationByDate : {},
        todayDate: n.todayDate || getTodayDateString(),
        providerStatus: n.providerStatus || getAIProviderStatus(),
      }
    }

    case 'fitness': {
      const f = rawContexts?.fitness || {}
      // Exclude age, heightCm, weightKg, medical notes, and ALL cycle data
      return {
        profile: {
          isConfigured: Boolean(f.profile?.isConfigured),
          primaryGoal: f.profile?.primaryGoal || '',
          experienceLevel: f.profile?.experienceLevel || '',
          preferredCategories: Array.isArray(f.profile?.preferredCategories) ? f.profile.preferredCategories : [],
          preferredDurationMinutes: f.profile?.preferredDurationMinutes ?? null,
          equipmentAvailability: f.profile?.equipmentAvailability || '',
          preferredEnvironment: f.profile?.preferredEnvironment || '',
        },
        workoutRecords: Array.isArray(f.workoutRecords) ? f.workoutRecords : [],
        activitySummary: f.activitySummary || null,
      }
    }

    case 'workplace': {
      // Strictly isolated: ZERO cycle, nutrition, or fitness data passed
      const w = rawContexts?.workplace || {}
      return {
        isAvailable: Boolean(w.isAvailable),
        tasks: Array.isArray(w.tasks) ? w.tasks : [],
        availabilityPreferences: w.availabilityPreferences || null,
        referenceDate: w.referenceDate || getTodayDateString(),
        getSnapshot: typeof w.getSnapshot === 'function' ? w.getSnapshot : null,
      }
    }

    case 'general':
    default: {
      return {
        mode: classification.generalMode || 'help',
        mutationDescription: classification.mutationDescription || null,
        targetRoutes: classification.targetRoutes || [],
      }
    }
  }
}

/**
 * Normalizes every agent response into the unified structured contract (Part 6).
 */
export function normalizeAgentResponse(rawResponse, fallbackAgentId = 'general') {
  const validStatuses = ['success', 'unavailable', 'needs_clarification', 'error', 'safety_notice']
  const raw = rawResponse && typeof rawResponse === 'object' ? rawResponse : {}

  const agentId = raw.agentId || fallbackAgentId
  const meta = AGENT_REGISTRY[agentId]
  const status = validStatuses.includes(raw.status) ? raw.status : 'error'

  const actions = Array.isArray(raw.actions)
    ? raw.actions.filter((a) => a && typeof a.label === 'string' && (a.path || a.query || a.routineId || a.exerciseId))
    : []

  return {
    agentId,
    agentName: raw.agentName || meta?.name || 'Specialized Agent',
    status,
    message: typeof raw.message === 'string' && raw.message.trim()
      ? raw.message
      : 'Unable to formulate a complete response.',
    data: raw.data && typeof raw.data === 'object' ? raw.data : null,
    source: raw.source || meta?.name || 'SYNC FLOW Service',
    actions,
    clarificationRequired: Boolean(raw.clarificationRequired),
    clarificationPrompt: raw.clarificationPrompt || null,
    safetyNotice: raw.safetyNotice || null,
    confirmationRequired: raw.confirmationRequired || null,
  }
}

/**
 * Deduplicates action buttons cleanly by key.
 */
function mergeActions(agentResponses = []) {
  const seen = new Set()
  const merged = []

  for (const resp of agentResponses) {
    for (const action of resp.actions || []) {
      const key = `${action.type}|${action.path || ''}|${action.query || ''}|${action.routineId || ''}|${action.exerciseId || ''}|${action.label}`
      if (!seen.has(key)) {
        seen.add(key)
        merged.push(action)
      }
    }
  }

  return merged
}

/**
 * Builds the top-level combined human-readable summary and orchestrator status.
 */
function buildCombinedSummary(classification, agentResponses) {
  if (agentResponses.length === 1) {
    return {
      status: agentResponses[0].status,
      summaryMessage: agentResponses[0].message,
    }
  }

  const succeeded = agentResponses.filter((r) => r.status === 'success' || r.status === 'safety_notice')
  const errored = agentResponses.filter((r) => r.status === 'error')
  const unavailable = agentResponses.filter((r) => r.status === 'unavailable')

  let overallStatus = 'success'
  if (succeeded.length === 0 && unavailable.length > 0 && errored.length === 0) {
    overallStatus = 'unavailable'
  } else if (succeeded.length === 0 && errored.length > 0) {
    overallStatus = 'error'
  } else if (errored.length > 0 || unavailable.length > 0) {
    overallStatus = 'partial_success'
  }

  const header = `Coordinated response across **${agentResponses.map((r) => r.agentName).join(' + ')}** (${classification.reason})`
  return {
    status: overallStatus,
    summaryMessage: header,
  }
}

/**
 * Central AI Orchestrator Entry Point.
 *
 * @param {object} params
 * @param {string} params.query - Employee message
 * @param {object} params.contexts - { cycle, nutrition, fitness, workplace }
 * @param {object} params.registryOverrides - Optional registry map for unit tests / extensions
 * @param {Date} params.asOfDate - Optional reference date
 * @returns {object} Normalized orchestrator payload
 */
export function orchestrateQuery({
  query = '',
  contexts = {},
  registryOverrides = {},
  asOfDate = new Date(),
} = {}) {
  const classification = classifyQuery(query)
  const effectiveRegistry = { ...AGENT_REGISTRY, ...registryOverrides }

  const agentResponses = classification.domains.map((agentId) => {
    const agent = effectiveRegistry[agentId]
    if (!agent || typeof agent.execute !== 'function') {
      return normalizeAgentResponse(
        {
          agentId,
          status: 'error',
          message: `The ${agentId} agent adapter is unavailable or misconfigured.`,
          source: 'Central AI Orchestrator',
        },
        agentId
      )
    }

    const scopedContext = buildScopedAgentContext(agentId, contexts, {
      classification,
      asOfDate,
    })

    try {
      const rawOutput = agent.execute({ query, scopedContext })
      return normalizeAgentResponse(rawOutput, agentId)
    } catch {
      return normalizeAgentResponse(
        {
          agentId,
          agentName: agent.name,
          status: 'error',
          message: `Unable to retrieve information from ${agent.name} right now. Other modules remain unaffected.`,
          source: 'Central AI Orchestrator Fault Boundary',
        },
        agentId
      )
    }
  })

  const { status, summaryMessage } = buildCombinedSummary(classification, agentResponses)
  const safetyNotices = agentResponses
    .map((r) => r.safetyNotice)
    .filter(Boolean)
  const confirmationRequired = agentResponses.find((r) => r.confirmationRequired)?.confirmationRequired || null

  return {
    query: String(query || '').trim(),
    routingOutcome: classification.routingOutcome,
    routedAgents: classification.domains,
    classificationReason: classification.reason,
    status,
    summaryMessage,
    agentResponses,
    actions: mergeActions(agentResponses),
    safetyNotices: Array.from(new Set(safetyNotices)),
    confirmationRequired,
    timestamp: new Date().toISOString(),
  }
}

export const MOBILITY_SUGGESTED_PROMPTS = [
  'Summarize my nutrition and fitness activity',
  'What is my current estimated cycle phase?',
  'How many calories have I recorded today?',
  'Suggest a workout based on my preferences',
  'I have 15 minutes. Suggest a meal-planning action and a short workout',
  'Show my wellness check-ins and recent workouts',
  'Show my tasks and recent workouts',
  'Give me an overview of my wellness activity',
]
